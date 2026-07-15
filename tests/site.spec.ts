import {test, expect, type Page, type Route} from '@playwright/test'

// The Sanity content API the page fetches on load.
const SANITY_API = '**/*.apicdn.sanity.io/**'
// The image CDN the gallery <img>s point at.
const SANITY_CDN = '**/cdn.sanity.io/**'

const FAKE_IMG = 'https://cdn.sanity.io/images/ccpy6k9q/production/deadbeef-1500x2000.jpg'
const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')

type Piece = Record<string, unknown>

const piece = (over: Piece = {}): Piece => ({
  cat: 'ribbon',
  name: 'Rose Ribbon Skirt',
  meta: 'Ribbon · cotton',
  year: '2025',
  tag: null,
  img: FAKE_IMG,
  ...over,
})

/** Serve a canned Sanity response so tests never touch the network. */
async function stubSanity(page: Page, pieces: Piece[], settings: Piece | null = null) {
  await page.route(SANITY_API, (route: Route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({result: {pieces, settings}}),
    }),
  )
}

test.beforeEach(async ({page}) => {
  // Never fetch real images; keeps the suite offline and fast.
  await page.route(SANITY_CDN, (route) =>
    route.fulfill({status: 200, contentType: 'image/gif', body: PIXEL}),
  )
})

test.describe('gallery renders from Sanity', () => {
  test('shows a card per piece with its caption', async ({page}) => {
    await stubSanity(page, [
      piece({name: 'Rose Ribbon Skirt', year: '2025', meta: 'Ribbon · cotton'}),
      piece({name: 'Land Back Earrings', cat: 'bead'}),
    ])
    await page.goto('/')

    await expect(page.locator('.gcard')).toHaveCount(2)
    await expect(page.locator('.gcard .nm').first()).toHaveText('Rose Ribbon Skirt')
    await expect(page.locator('.gcard .yr').first()).toHaveText('2025')
    await expect(page.locator('.gcard .meta').first()).toHaveText('Ribbon · cotton')
    await expect(page.locator('#counter')).toHaveText('2 pieces')
  })

  test('badge shows only when a piece has one', async ({page}) => {
    await stubSanity(page, [piece({tag: 'Featured'}), piece({name: 'Plain', tag: null})])
    await page.goto('/')
    await expect(page.locator('.gcard .badge')).toHaveCount(1)
    await expect(page.locator('.gcard .badge')).toHaveText('Featured')
  })

  // REGRESSION: GROQ returns null (not undefined) for fields an editor left blank.
  // Interpolating that straight into the template rendered the literal text "null"
  // on all 61 imported pieces.
  test('blank fields render empty, never the text "null"', async ({page}) => {
    await stubSanity(page, [piece({meta: null, year: null, tag: null})])
    await page.goto('/')

    const card = page.locator('.gcard').first()
    await expect(card).toBeVisible()
    await expect(card).not.toContainText('null')
    await expect(card.locator('.meta')).toHaveText('')
    await expect(card.locator('.yr')).toHaveText('')
    await expect(card.locator('.badge')).toHaveCount(0)
  })

  // REGRESSION: piece titles are remote CMS text now, not hardcoded literals. A quote
  // must not break out of the alt/aria-label attribute it lands in.
  test('CMS text is escaped, not injected as markup', async ({page}) => {
    const nasty = 'Rose "Wild" <b>Thorn</b> & Co'
    await stubSanity(page, [piece({name: nasty})])
    await page.goto('/')

    const card = page.locator('.gcard').first()
    await expect(card.locator('.nm')).toHaveText(nasty)
    await expect(card.locator('.nm b')).toHaveCount(0) // rendered as text, not parsed
    await expect(card.locator('img')).toHaveAttribute('alt', nasty)
  })
})

// REGRESSION: Sanity keeps unpublished edits as a separate `drafts.*` document, so an
// unfiltered query renders every in-progress edit as a duplicate card -- and this
// dataset is public, so drafts would be world-readable.
test('the content query excludes draft documents', async ({page}) => {
  let query = ''
  await page.route(SANITY_API, (route) => {
    query = new URL(route.request().url()).searchParams.get('query') ?? ''
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({result: {pieces: [piece()], settings: null}}),
    })
  })
  await page.goto('/')
  await expect(page.locator('.gcard')).toHaveCount(1)

  expect(query).toContain('_type=="piece"')
  expect(query).toContain('!(_id in path("drafts.**"))')
  // the singleton is fetched with the same guard
  expect(query).toContain('_type=="siteSettings" && !(_id in path("drafts.**"))')
})

test.describe('resilience', () => {
  test('falls back to bundled pieces when Sanity is unreachable', async ({page}) => {
    await page.route(SANITY_API, (route) => route.abort())
    await page.goto('/')

    await expect(page.locator('.gcard')).toHaveCount(5)
    await expect(page.locator('.gcard .nm').first()).toHaveText('Beaded Bandolier Bag')
  })

  test('falls back when Sanity returns no pieces', async ({page}) => {
    await stubSanity(page, [])
    await page.goto('/')
    await expect(page.locator('.gcard')).toHaveCount(5)
  })

  test('falls back when Sanity errors', async ({page}) => {
    await page.route(SANITY_API, (route) => route.fulfill({status: 500, body: 'boom'}))
    await page.goto('/')
    await expect(page.locator('.gcard')).toHaveCount(5)
  })

  test('fallback images are local and unmangled by CDN params', async ({page}) => {
    await page.route(SANITY_API, (route) => route.abort())
    await page.goto('/')
    const src = await page.locator('.gcard img').first().getAttribute('src')
    expect(src).toBe('assets/work-beaded-bag.jpg')
  })
})

test('gallery images request a resized image from the CDN', async ({page}) => {
  await stubSanity(page, [piece()])
  await page.goto('/')

  const src = await page.locator('.gcard img').first().getAttribute('src')
  expect(src).toContain('w=680')
  expect(src).toContain('auto=format') // WebP/AVIF negotiation -- the whole compression win
})

test('category filter narrows the gallery', async ({page}) => {
  await stubSanity(page, [
    piece({name: 'A Skirt', cat: 'ribbon'}),
    piece({name: 'Some Earrings', cat: 'bead'}),
    piece({name: 'A Tote', cat: 'bag'}),
  ])
  await page.goto('/')
  await expect(page.locator('.gcard')).toHaveCount(3)

  await page.locator('.filter', {hasText: 'Jewelry'}).click()
  await expect(page.locator('.gcard')).toHaveCount(1)
  await expect(page.locator('.gcard .nm')).toHaveText('Some Earrings')
  await expect(page.locator('#counter')).toHaveText('1 piece')

  await page.locator('.filter', {hasText: 'All'}).click()
  await expect(page.locator('.gcard')).toHaveCount(3)
})

test('clicking a card opens the lightbox for that piece', async ({page}) => {
  await stubSanity(page, [
    piece({name: 'First Piece', cat: 'bead', year: '2024'}),
    piece({name: 'Second Piece'}),
  ])
  await page.goto('/')

  await page.locator('.gcard').first().click()
  await expect(page.locator('#lb')).toHaveClass(/open/)
  await expect(page.locator('#lbTitle')).toHaveText('First Piece')
  await expect(page.locator('#lbK')).toHaveText('Beadwork') // category label lookup
  await expect(page.locator('#lbCount')).toHaveText('01 / 02')

  await page.locator('#lbNext').click()
  await expect(page.locator('#lbTitle')).toHaveText('Second Piece')

  await page.locator('#lbClose').click()
  await expect(page.locator('#lb')).not.toHaveClass(/open/)
})

test.describe('page copy', () => {
  test('keeps the built-in copy when no settings document exists', async ({page}) => {
    await stubSanity(page, [piece()], null)
    await page.goto('/')
    await expect(page.locator('#heroHeadLead')).toHaveText('Welcome to my')
    await expect(page.locator('#heroHeadEm')).toHaveText('studio.')
    await expect(page.locator('#heroPortrait')).toHaveClass(/is-placeholder/)
  })

  test('Sanity settings override the built-in copy', async ({page}) => {
    await stubSanity(page, [piece()], {
      heroHeadingLead: 'Welcome to the',
      heroHeadingEmphasis: 'workshop.',
      heroLocaleTags: ['Portland', 'Made to order'],
      commissionSteps: [{title: 'Say hi', detail: 'Tell me the occasion.'}],
    })
    await page.goto('/')

    await expect(page.locator('#heroHeadLead')).toHaveText('Welcome to the')
    await expect(page.locator('#heroHeadEm')).toHaveText('workshop.')
    await expect(page.locator('#heroLocale span')).toHaveCount(2)
    await expect(page.locator('#commissionSteps li')).toHaveCount(1)
    await expect(page.locator('#commissionSteps .num')).toHaveText('01')
  })

  test('a portrait in Sanity replaces the placeholder', async ({page}) => {
    await stubSanity(page, [piece()], {heroPortrait: FAKE_IMG})
    await page.goto('/')

    const portrait = page.locator('#heroPortrait')
    await expect(portrait).not.toHaveClass(/is-placeholder/)
    await expect(portrait.locator('img')).toHaveAttribute('alt', /.+/) // a11y: never empty
    await expect(portrait.locator('.ph-note')).toHaveCount(0)
  })
})

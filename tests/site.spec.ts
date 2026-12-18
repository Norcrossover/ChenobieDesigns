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
  let requestUrl = ''
  await page.route(SANITY_API, (route) => {
    requestUrl = route.request().url()
    query = new URL(requestUrl).searchParams.get('query') ?? ''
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
  // alt is optional CMS text; the query has to ask for it or the page can never prefer it
  expect(query).toContain('images[0].alt')
  expect(query).toContain('heroPortrait.alt')
  expect(query).toContain('opbImage.alt')

  // v2024-01-01 defaults to the raw perspective, which can return drafts. The
  // cached CDN (apicdn) plus an explicit published perspective is what keeps a
  // traffic spike off the uncached API and unpublished edits off the page.
  const url = new URL(requestUrl)
  expect(url.hostname.endsWith('apicdn.sanity.io')).toBe(true)
  expect(url.searchParams.get('perspective')).toBe('published')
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

  test('falls back when Sanity rate-limits the request', async ({page}) => {
    await page.route(SANITY_API, (route) => route.fulfill({status: 429, body: 'slow down'}))
    await page.goto('/')
    await expect(page.locator('.gcard')).toHaveCount(5)
    await expect(page.locator('.gcard .nm').first()).toHaveText('Beaded Bandolier Bag')
  })

  // The page aborts a hung query and renders the bundled pieces. The init script
  // shortens AbortSignal.timeout so this does not wait on the real 8s budget.
  test('falls back when Sanity does not answer in time', async ({page}) => {
    await page.addInitScript(() => {
      const orig = AbortSignal.timeout.bind(AbortSignal)
      AbortSignal.timeout = (ms) => orig(Math.min(Number(ms) || 0, 250))
    })
    await page.route(SANITY_API, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({result: {pieces: [piece({name: 'Too late'})], settings: null}}),
      }).catch(() => {})
    })
    await page.goto('/')
    await expect(page.locator('.gcard .nm').first()).toHaveText('Beaded Bandolier Bag', {timeout: 4000})
    await expect(page.locator('.gcard', {hasText: 'Too late'})).toHaveCount(0)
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
    await expect(portrait.locator('img')).toHaveAttribute('alt', 'Chenoa Landry, Chenobie Designs')
    await expect(portrait.locator('.ph-note')).toHaveCount(0)
  })

  test('portrait and OPB alt text override the defaults when Sanity has them', async ({page}) => {
    await stubSanity(page, [piece()], {
      heroPortrait: FAKE_IMG,
      heroPortraitAlt: 'Chenoa in the studio',
      opbImage: FAKE_IMG,
      opbImageAlt: 'Chenoa at the land return',
    })
    await page.goto('/')
    await expect(page.locator('#heroPortrait img')).toHaveAttribute('alt', 'Chenoa in the studio')
    await expect(page.locator('#opbImg')).toHaveAttribute('alt', 'Chenoa at the land return')
  })

  test('CMS copy cannot inject markup', async ({page}) => {
    await stubSanity(page, [piece()], {
      heroLocaleTags: ['<img src=x onerror=alert(1)>', 'Portland'],
      commissionSteps: [{title: '<b>Owned</b>', detail: '<script>x</script>'}],
    })
    await page.goto('/')
    await expect(page.locator('#heroLocale img')).toHaveCount(0)
    await expect(page.locator('#heroLocale span').first()).toHaveText('<img src=x onerror=alert(1)>')
    await expect(page.locator('#commissionSteps b, #commissionSteps script')).toHaveCount(0)
    await expect(page.locator('#commissionSteps .t')).toContainText('<b>Owned</b>')
  })
})

test.describe('accessibility', () => {
  test.beforeEach(async ({page}) => {
    await stubSanity(page, [piece({name: 'Rose Ribbon Skirt'}), piece({name: 'Second Piece'})])
    await page.goto('/')
  })

  test('skip link moves focus to the main landmark', async ({page}) => {
    const skip = page.getByRole('link', {name: 'Skip to content'})
    await expect(skip).toHaveAttribute('href', '#main')
    await expect(page.locator('main#main')).toHaveCount(1)
    await skip.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('main#main')).toBeFocused()
  })

  test('form labels are tied to their fields and inputs keep a visible focus ring', async ({page}) => {
    const pairs: [string, string][] = [
      ['cf-name', 'Your name'],
      ['cf-email', 'Email'],
      ['cf-occasion', 'Occasion'],
      ['cf-budget', 'Budget'],
      ['cf-message', 'Tell me more'],
    ]
    for (const [id, text] of pairs) {
      await expect(page.locator(`label[for="${id}"]`)).toHaveText(text)
      await expect(page.locator(`#${id}`)).toHaveCount(1)
    }
    await page.locator('label[for="cf-name"]').click()
    await expect(page.locator('#cf-name')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('#cf-email')).toBeFocused()

    const ring = await page.locator('#cf-email').evaluate((el) => {
      const s = getComputedStyle(el)
      return {style: s.outlineStyle, width: parseFloat(s.outlineWidth)}
    })
    expect(ring.style).not.toBe('none')
    expect(ring.width).toBeGreaterThanOrEqual(2)
  })

  test('interest chips are toggle buttons', async ({page}) => {
    const chip = page.getByRole('button', {name: 'Embroidery'})
    await expect(chip).toHaveAttribute('type', 'button')
    await expect(chip).toHaveAttribute('aria-pressed', 'false')
    await chip.focus()
    await page.keyboard.press('Space')
    await expect(chip).toHaveAttribute('aria-pressed', 'true')
    await expect(chip).toHaveClass(/on/)
    await page.keyboard.press('Enter')
    await expect(chip).toHaveAttribute('aria-pressed', 'false')
    await expect(page.locator('#cf-name')).toBeVisible()
    await expect(page.locator('fieldset legend')).toHaveText('What are you dreaming about?')
  })

  test('lightbox traps tab and returns focus to the card that opened it', async ({page}) => {
    const card = page.locator('.gcard').nth(1)
    await card.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('#lb')).toHaveClass(/open/)
    await expect(page.locator('#lbClose')).toBeFocused()

    await page.keyboard.press('Shift+Tab')
    await expect(page.locator('#lbCta')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('#lbClose')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('#lbPrev')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('#lbNext')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('#lbCta')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('#lbClose')).toBeFocused()

    const outside = await page.evaluate(() => {
      const lb = document.getElementById('lb')
      return lb ? lb.contains(document.activeElement) : false
    })
    expect(outside).toBe(true)

    await page.keyboard.press('Escape')
    await expect(page.locator('#lb')).not.toHaveClass(/open/)
    await expect(card).toBeFocused()
  })
})

test.describe('image alt text', () => {
  test('prefers alt text and falls back to the piece title', async ({page}) => {
    await stubSanity(page, [
      piece({name: 'Rose Ribbon Skirt', alt: 'Rose ribbon skirt on a wooden chair'}),
      piece({name: 'No Alt Piece', alt: null}),
      piece({name: 'Blank Alt', alt: '   '}),
    ])
    await page.goto('/')
    const imgs = page.locator('.gcard img')
    await expect(imgs.nth(0)).toHaveAttribute('alt', 'Rose ribbon skirt on a wooden chair')
    await expect(imgs.nth(1)).toHaveAttribute('alt', 'No Alt Piece')
    await expect(imgs.nth(2)).toHaveAttribute('alt', 'Blank Alt')

    await page.locator('.gcard').first().click()
    await expect(page.locator('#lbImg')).toHaveAttribute('alt', 'Rose ribbon skirt on a wooden chair')
  })

  test('blank piece text does not render the word null in the lightbox', async ({page}) => {
    await stubSanity(page, [piece({name: null, meta: null, year: null, cat: null, alt: null})])
    await page.goto('/')
    await page.locator('.gcard').click()
    await expect(page.locator('#lbTitle')).toHaveText('')
    await expect(page.locator('#lb')).not.toContainText('null')
    await expect(page.locator('#lbImg')).toHaveAttribute('alt', '')
  })
})

test.describe('untrusted content', () => {
  test('rejects image urls that are not the Sanity image CDN or a local asset', async ({page}) => {
    await stubSanity(page, [
      piece({name: 'Breakout', img: 'https://cdn.sanity.io/images/x.jpg" onerror="window.__xss=1'}),
      piece({name: 'Script URL', img: 'javascript:alert(1)'}),
    ])
    await page.goto('/')
    await expect(page.locator('.gcard img')).toHaveCount(0)
    await expect(page.locator('.gcard .ph-label').first()).toHaveText('Breakout')
    expect(await page.evaluate(() => (window as unknown as {__xss?: number}).__xss)).toBeUndefined()
  })

  test('ignores an article link that is not http(s) and still applies a real one', async ({page}) => {
    await stubSanity(page, [piece()], {opbArticleUrl: 'javascript:alert(1)'})
    await page.goto('/')
    await expect(page.locator('#opbReadLink')).toHaveAttribute('href', /^https:\/\//)
    await expect(page.locator('#opbFrame')).toHaveAttribute('href', /^https:\/\//)
    const read = await page.locator('#opbReadLink').getAttribute('href')
    expect(read?.toLowerCase().startsWith('javascript:')).toBe(false)

    await stubSanity(page, [piece()], {opbArticleUrl: 'https://www.opb.org/example-story'})
    await page.goto('/')
    await expect(page.locator('#opbReadLink')).toHaveAttribute('href', 'https://www.opb.org/example-story')
    await expect(page.locator('#opbFrame')).toHaveAttribute('href', 'https://www.opb.org/example-story')
  })

  test('a javascript portrait url does not replace the placeholder', async ({page}) => {
    await stubSanity(page, [piece()], {heroPortrait: 'javascript:alert(1)', heroPortraitAlt: 'ignored'})
    await page.goto('/')
    await expect(page.locator('#heroPortrait')).toHaveClass(/is-placeholder/)
    await expect(page.locator('#heroPortrait img')).toHaveCount(0)
  })
})

test.describe('form and outbound links', () => {
  test('honeypot, lengths, and new-tab links are hardened', async ({page}) => {
    await stubSanity(page, [piece()])
    await page.goto('/')

    const hp = page.locator('input[name="_gotcha"]')
    await expect(hp).toHaveCount(1)
    await expect(hp).toHaveAttribute('tabindex', '-1')
    await expect(hp).toHaveAttribute('autocomplete', 'off')
    await page.locator('#cf-message').focus()
    await page.keyboard.press('Tab')
    await expect(page.locator('#cf button[type="submit"]')).toBeFocused()

    await expect(page.locator('#cf-name')).toHaveAttribute('maxlength', '120')
    await expect(page.locator('#cf-email')).toHaveAttribute('maxlength', '254')
    await expect(page.locator('#cf-message')).toHaveAttribute('maxlength', '4000')

    const links = page.locator('a[target="_blank"]')
    const n = await links.count()
    expect(n).toBeGreaterThan(0)
    for (let i = 0; i < n; i++) {
      const rel = (await links.nth(i).getAttribute('rel')) ?? ''
      expect(rel.split(/\s+/)).toEqual(expect.arrayContaining(['noopener', 'noreferrer']))
    }
  })

  test('selected chips are submitted with the inquiry', async ({page}) => {
    let body = ''
    await page.route('**/formspree.io/**', async (route) => {
      body = route.request().postData() ?? ''
      await route.fulfill({status: 200, contentType: 'application/json', body: '{}'})
    })
    await stubSanity(page, [piece()])
    await page.goto('/')
    await page.locator('#cfChips').getByRole('button', {name: 'Moccasins'}).click()
    await page.locator('#cf-name').fill('Ada Lovelace')
    await page.locator('#cf-email').fill('ada@example.com')
    await page.locator('#cf button[type="submit"]').click()
    await expect(page.locator('.form-thanks')).toBeVisible()
    expect(body).toContain('name="interests"')
    expect(body).toContain('moccasins')
    expect(body).toContain('name="_gotcha"')
    expect(body).toContain('Ada Lovelace')
  })
})

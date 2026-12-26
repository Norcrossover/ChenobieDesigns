import {defineType, defineField} from 'sanity'

// Editable page copy. Every field is optional — the website keeps its
// hardcoded default whenever a field is left blank, so nothing breaks if a
// section is only partly filled in.
//
// The initialValues mirror the live copy in index.html so this document opens
// pre-filled instead of blank — you can't edit what you can't see. They are a
// one-shot snapshot: Sanity only applies them when the document is first
// created, and once anyone edits a field here the two copies diverge on
// purpose. Sanity wins at runtime, so index.html's text is the fallback from
// then on, not the source of truth.
export default defineType({
  name: 'siteSettings',
  title: 'Site content',
  type: 'document',
  // This document has no title field — it *is* the site's copy, there's only ever
  // one, and the pane is already labelled "Site content". Without this, Sanity
  // renders a big muted "Untitled" heading above the form, which reads like
  // something is broken or unnamed. Hide it.
  __experimental_formPreviewTitle: false,
  groups: [
    {name: 'hero', title: 'Hero'},
    {name: 'opb', title: 'Community / OPB'},
    {name: 'commission', title: 'Commission'},
  ],
  fields: [
    // ---- Hero ----
    defineField({
      name: 'heroHello',
      title: 'Greeting',
      type: 'string',
      group: 'hero',
      initialValue: "Hi, I'm Chenobie",
    }),
    defineField({
      name: 'heroHeadingLead',
      title: 'Heading (start)',
      description: 'e.g. "Welcome to my"',
      type: 'string',
      group: 'hero',
      initialValue: 'Welcome to my',
    }),
    defineField({
      name: 'heroHeadingEmphasis',
      title: 'Heading (pink word)',
      description: 'The highlighted word, e.g. "studio."',
      type: 'string',
      group: 'hero',
      initialValue: 'studio.',
    }),
    defineField({
      name: 'heroLede',
      title: 'Intro paragraph',
      type: 'text',
      rows: 3,
      group: 'hero',
      initialValue:
        "I'm an Indigenous artist in Portland. I make embroidery, ribbon apparel, beaded jewelry, leather belts, and moccasins from my home studio, one piece at a time.",
    }),
    defineField({
      name: 'heroPortrait',
      title: 'Portrait photo',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          description:
            'Describe the portrait for someone who cannot see it. Leave blank to use the default caption.',
        }),
      ],
      group: 'hero',
    }),
    defineField({
      name: 'heroLocaleTags',
      title: 'Locale tags',
      description: 'The small caps line under the intro, e.g. "Portland, Oregon".',
      type: 'array',
      of: [{type: 'string'}],
      group: 'hero',
      initialValue: ['Portland, Oregon', 'Puyallup & Ojibwe', 'Made to order'],
    }),

    // ---- Community / OPB ----
    // The OPB headline is a specific news story ("a church gave 4,800 sq ft back")
    // and stays hardcoded in index.html; only the surrounding copy is editable here.
    defineField({
      name: 'opbEyebrow',
      title: 'Eyebrow',
      type: 'string',
      group: 'opb',
      initialValue: "Community · Barbie's Village PDX",
    }),
    defineField({
      name: 'opbBody',
      title: 'Body',
      type: 'text',
      rows: 4,
      group: 'opb',
      initialValue:
        "Beyond the studio, I'm a contributor to Barbie's Village PDX, a Native-led project under the Future Generations Collaborative, and a certified Native doula. In 2024 OPB covered the moment Laurelhurst Presbyterian returned the property to the community, one of the few Land Back projects in the city.",
    }),
    defineField({
      name: 'opbDateLabel',
      title: 'Date label',
      type: 'string',
      group: 'opb',
      initialValue: 'March 30, 2024',
    }),
    defineField({
      name: 'opbArticleUrl',
      title: 'Article link',
      type: 'url',
      group: 'opb',
      description: 'Full https link to the article. Other kinds of links are ignored on the site.',
      initialValue:
        'https://www.opb.org/article/2024/03/30/presbyterian-church-laurelhurst-barbie-village/',
      validation: (rule) => rule.uri({scheme: ['http', 'https']}),
    }),
    defineField({
      name: 'opbImage',
      title: 'Image',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          description:
            'Describe this photo for someone who cannot see it. Leave blank to keep the default caption.',
        }),
      ],
      group: 'opb',
    }),

    // ---- Commission ----
    defineField({
      name: 'commissionEyebrow',
      title: 'Eyebrow',
      type: 'string',
      group: 'commission',
      initialValue: 'Custom orders',
    }),
    defineField({
      name: 'commissionHeading',
      title: 'Heading (start)',
      type: 'string',
      group: 'commission',
      initialValue: "Let's make",
    }),
    defineField({
      name: 'commissionHeadingEmphasis',
      title: 'Heading (pink word)',
      type: 'string',
      group: 'commission',
      initialValue: 'something.',
    }),
    defineField({
      name: 'commissionIntro',
      title: 'Intro paragraph',
      type: 'text',
      rows: 3,
      group: 'commission',
      initialValue:
        'Tell me what you have in mind. The occasion, the timing, anything that inspires the piece. I read every note and reply within a week.',
    }),
    defineField({
      name: 'commissionSteps',
      title: 'Steps',
      type: 'array',
      group: 'commission',
      // The numbers (01/02/03) are generated from position, not stored.
      initialValue: [
        {title: 'Send a note', detail: 'Share the occasion, sizes, colors, references.'},
        {title: 'We design together', detail: 'I sketch, you respond. A 30% deposit holds your spot.'},
        {title: 'Three to eight weeks', detail: "I'll send photos as the piece comes together."},
      ],
      of: [
        {
          type: 'object',
          fields: [
            {name: 'title', title: 'Title', type: 'string'},
            {name: 'detail', title: 'Detail', type: 'string'},
          ],
          preview: {select: {title: 'title', subtitle: 'detail'}},
        },
      ],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Site content'}),
  },
})

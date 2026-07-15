import {defineType, defineField} from 'sanity'

// Editable page copy. Every field is optional — the website keeps its
// hardcoded default whenever a field is left blank, so nothing breaks if a
// section is only partly filled in.
export default defineType({
  name: 'siteSettings',
  title: 'Site content',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Hero'},
    {name: 'opb', title: 'Community / OPB'},
    {name: 'commission', title: 'Commission'},
  ],
  fields: [
    // ---- Hero ----
    defineField({name: 'heroHello', title: 'Greeting', type: 'string', group: 'hero'}),
    defineField({
      name: 'heroHeadingLead',
      title: 'Heading (start)',
      description: 'e.g. "Welcome to my"',
      type: 'string',
      group: 'hero',
    }),
    defineField({
      name: 'heroHeadingEmphasis',
      title: 'Heading (pink word)',
      description: 'The highlighted word, e.g. "studio."',
      type: 'string',
      group: 'hero',
    }),
    defineField({name: 'heroLede', title: 'Intro paragraph', type: 'text', rows: 3, group: 'hero'}),
    defineField({
      name: 'heroPortrait',
      title: 'Portrait photo',
      type: 'image',
      options: {hotspot: true},
      group: 'hero',
    }),
    defineField({
      name: 'heroLocaleTags',
      title: 'Locale tags',
      description: 'The small caps line under the intro, e.g. "Portland, Oregon".',
      type: 'array',
      of: [{type: 'string'}],
      group: 'hero',
    }),

    // ---- Community / OPB ----
    // The OPB headline is a specific news story ("a church gave 4,800 sq ft back")
    // and stays hardcoded in index.html; only the surrounding copy is editable here.
    defineField({name: 'opbEyebrow', title: 'Eyebrow', type: 'string', group: 'opb'}),
    defineField({name: 'opbBody', title: 'Body', type: 'text', rows: 4, group: 'opb'}),
    defineField({name: 'opbDateLabel', title: 'Date label', type: 'string', group: 'opb'}),
    defineField({name: 'opbArticleUrl', title: 'Article link', type: 'url', group: 'opb'}),
    defineField({
      name: 'opbImage',
      title: 'Image',
      type: 'image',
      options: {hotspot: true},
      group: 'opb',
    }),

    // ---- Commission ----
    defineField({name: 'commissionEyebrow', title: 'Eyebrow', type: 'string', group: 'commission'}),
    defineField({name: 'commissionHeading', title: 'Heading (start)', type: 'string', group: 'commission'}),
    defineField({name: 'commissionHeadingEmphasis', title: 'Heading (pink word)', type: 'string', group: 'commission'}),
    defineField({name: 'commissionIntro', title: 'Intro paragraph', type: 'text', rows: 3, group: 'commission'}),
    defineField({
      name: 'commissionSteps',
      title: 'Steps',
      type: 'array',
      group: 'commission',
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

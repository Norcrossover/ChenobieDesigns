import {defineType, defineField} from 'sanity'
import {orderRankField} from '@sanity/orderable-document-list'

// A single work in the gallery. `images[0]` is the cover shown on the card.
export default defineType({
  name: 'piece',
  title: 'Gallery piece',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      description: 'Drives the filter pills on the site.',
      type: 'string',
      options: {
        list: [
          {title: 'Ribbon apparel', value: 'ribbon'},
          {title: 'Beadwork / jewelry', value: 'bead'},
          {title: 'Moccasins', value: 'mocs'},
          {title: 'Bags / totes', value: 'bag'},
          {title: 'Beadwork · Leather', value: 'bead-leather'},
          {title: 'Leatherwork (belts)', value: 'leather'},
          {title: 'Embroidery', value: 'embroidery'},
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'meta',
      title: 'Materials line',
      description: 'The small caption, e.g. "Beadwork · wool · leather".',
      type: 'string',
    }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'string',
    }),
    defineField({
      name: 'tag',
      title: 'Badge (optional)',
      description: 'Small corner badge, e.g. "Featured" or "New". Leave blank for none.',
      type: 'string',
    }),
    defineField({
      name: 'images',
      title: 'Photos',
      description: 'First photo is the cover. Add more shots of the same piece here.',
      type: 'array',
      of: [
        {
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({
              name: 'alt',
              title: 'Alt text',
              type: 'string',
              description:
                'Describe this photo for someone who cannot see it. Leave blank to use the piece title.',
            }),
          ],
        },
      ],
      validation: (rule) => rule.min(1),
    }),
    orderRankField({type: 'piece'}),
  ],
  preview: {
    select: {title: 'title', subtitle: 'meta', media: 'images.0'},
  },
})

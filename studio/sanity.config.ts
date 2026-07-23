import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {orderableDocumentListDeskItem} from '@sanity/orderable-document-list'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'Chenobie Designs',

  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'REPLACE_ME',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',

  plugins: [
    structureTool({
      structure: (S, context) =>
        S.list()
          .title('Content')
          .items([
            // Single "Site content" entry — no confusing "create new" list.
            S.listItem()
              .title('Site content')
              .id('siteSettings')
              .child(
                // .title() sets the pane's own header text. Without it the header
                // falls back to the document's preview title and shows "Untitled".
                S.document()
                  .schemaType('siteSettings')
                  .documentId('siteSettings')
                  .title('Site content'),
              ),
            S.divider(),
            // Drag-to-reorder gallery — this is the ordering Chenoa controls.
            orderableDocumentListDeskItem({
              type: 'piece',
              title: 'Gallery pieces',
              S,
              context,
            }),
          ]),
    }),
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
  },
})

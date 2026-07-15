import {defineCliConfig} from 'sanity/cli'

// projectId / dataset are read from env so this file never needs editing.
// After `npx sanity login`, set them via `npx sanity init --env` or a .env file:
//   SANITY_STUDIO_PROJECT_ID=xxxxxxxx
//   SANITY_STUDIO_DATASET=production
export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // Deploys the Studio to https://chenobie.sanity.studio (run `npx sanity deploy`).
  studioHost: 'chenobie',
})

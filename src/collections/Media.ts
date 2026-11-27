import path from 'path'
import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { isAdmin, isAdminOrEditor } from '@/access/roles'

const MIN_WIDTH = 1200

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    create: isAdminOrEditor,
    read: () => true,
    update: isAdminOrEditor,
    // Editors cannot delete — see IMPLEMENTATION_BRIEF.md §5 `users`.
    delete: isAdmin,
  },
  admin: {
    defaultColumns: ['filename', 'alt', 'credit'],
  },
  upload: {
    // Every deploy replaces the app directory, so in production uploads
    // must live outside it or each deploy deletes the photo library. The
    // hosting user's home directory survives deploys, so resolve against
    // that: unset or relative UPLOADS_DIR lands in ~/data/media, an absolute
    // UPLOADS_DIR is used as-is. Dev keeps ./data/media in the project.
    // HOME comes from the env, not os.homedir(): Next's build-time file
    // tracer evaluates os.homedir() and tries to bundle the whole home dir.
    staticDir: path.resolve(
      (process.env.NODE_ENV === 'production' && process.env.HOME) || process.cwd(),
      process.env.UPLOADS_DIR || 'data/media',
    ),
    mimeTypes: ['image/*', 'application/pdf'],
    focalPoint: true,
    crop: true,
    adminThumbnail: 'thumb',
    imageSizes: [
      { name: 'thumb', width: 400, height: undefined, position: 'centre' },
      { name: 'card', width: 800, height: undefined, position: 'centre' },
      { name: 'hero', width: 1800, height: undefined, position: 'centre' },
    ],
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        // Their photo library is inconsistent in resolution; this is the
        // guardrail so a low-res phone snapshot never lands in a hero/card
        // slot. PDFs and other non-image uploads have no width and skip this.
        if (data?.width && data.width < MIN_WIDTH) {
          throw new APIError(
            `Image is ${data.width}px wide. Minimum is ${MIN_WIDTH}px — upload a larger source image.`,
            400,
          )
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: {
        description: 'Required for every upload, including PDFs — no exceptions.',
      },
    },
    {
      name: 'credit',
      type: 'text',
    },
  ],
}

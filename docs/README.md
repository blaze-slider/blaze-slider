# Blaze Slider website

The landing page and docs for [blaze-slider.dev](https://blaze-slider.dev), a
Next.js app.

```bash
pnpm install
pnpm build:slider
pnpm dev
```

The live demos use the slider in `../blaze-slider`, not the one on npm. Run
`pnpm build:slider` again after changing it. `pnpm build:website` in the root of
the repo builds both, like Vercel does with [vercel.json](./vercel.json).

## Where things are

| Path                     | What it is                                        |
| ------------------------ | ------------------------------------------------- |
| `content/docs`           | The docs, one MDX file per page                   |
| `content/home.mdx`       | The text on the landing page                      |
| `src/lib/pages.ts`       | Title, description and order of every docs page   |
| `src/mdx-components.tsx` | How Markdown looks, and components for MDX files  |
| `src/app/(site)`         | The landing page, the docs page and their layout  |
| `src/components`         | Code blocks, tabs, the sidebar and the live demos |

## Adding a page

1. Create `content/docs/<slug>.mdx`. Start with a paragraph, not a title.
2. Add it to `src/lib/pages.ts`. The sidebar, metadata and share image follow
   from that. `contents: true` lists its sections beside it.

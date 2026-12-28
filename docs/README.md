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

| Path                       | What it is                                                    |
| -------------------------- | ------------------------------------------------------------- |
| `src/components/prose.css` | How the plain tags in `Prose` look, on every page             |
| `src/lib/pages.ts`         | Title, description and order of every docs page               |
| `src/lib/markdown.ts`      | The pages as Markdown, for `/docs/*.mdx` and `llms-full.txt`  |
| `src/app/(site)`           | The landing page and docs, one `page.tsx` each, in plain tags |
| `src/components`           | Code blocks, callouts, the sidebar and the live demos         |

## Adding a page

1. Create `src/app/(site)/docs/<slug>/page.tsx`. Start with a paragraph, not a
   title:

   ```tsx
   import { CodeBlock } from '@/components/code-block';
   import { DocsArticle, docsMetadata } from '@/components/docs-article';

   export const generateMetadata = docsMetadata('<slug>');

   export default function ExamplePage() {
     return (
       <DocsArticle slug="<slug>">
         <p>What the page is about.</p>

         <h2 id="usage">Usage</h2>

         <CodeBlock lang="js">{`
   slider.next();
   `}</CodeBlock>
       </DocsArticle>
     );
   }
   ```

2. Add it to `src/lib/pages.ts`. The sidebar, title and metadata come from
   there. `contents: true` lists its sections beside it, by the `id` of each
   `<h2>`.

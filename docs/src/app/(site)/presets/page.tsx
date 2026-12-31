import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CodeBlock } from '@/components/code-block';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Link } from '@/components/link';
import { Preview, type Preset } from './preview';

export const generateMetadata = docsMetadata('presets');

const presets: {
  id: Preset;
  title: string;
  description: string;
  start: number;
  padding: number;
}[] = [
  {
    id: 'card-fan',
    title: 'Card fan',
    description:
      'Cards follow a curved path and straighten out on a fast swipe.',
    start: 0,
    padding: 54,
  },
  {
    id: 'cover-flow',
    title: 'Cover flow',
    description:
      'The covers on either side turn inward as the middle one comes forward.',
    start: 3,
    padding: 18,
  },
  {
    id: 'soft-focus',
    title: 'Soft focus',
    description: 'Each slide comes into focus as it reaches the center.',
    start: 2,
    padding: 18,
  },
  {
    id: 'wave',
    title: 'Wave',
    description: 'Slides rise, dip and lean into the curve as you drag.',
    start: 2,
    padding: 48,
  },
  {
    id: 'shuffle',
    title: 'Shuffle',
    description:
      'The top card slides out to the side and slips behind the next one.',
    start: 5,
    padding: 38,
  },
];

export default function PresetsPage() {
  return (
    <DocsArticle slug="presets">
      <p>
        Drag a slider to try a preset. Open its code to copy the configuration
        or build your own with the <Link href="/plugins">Plugins API</Link>.
      </p>
      {presets.flatMap(({ id, title, description, start, padding }) => {
        // Show the exact module imported by the interactive preview.
        const code = readFileSync(
          join(process.cwd(), 'src/app/(site)/presets/recipes', id + '.ts'),
          'utf8'
        );
        return [
          <h2 className="mt-11 pr-32" id={id} key={id}>
            {title}
          </h2>,
          <details key={id + '-code'} className="group -mt-11">
            <summary className="hover:text-foreground ml-auto flex min-h-10 w-fit cursor-pointer list-none items-center gap-1.5 rounded-sm text-[13px] font-medium outline-offset-2 [&::-webkit-details-marker]:hidden">
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-4 fill-none stroke-current stroke-[1.4]"
              >
                <path d="m5 4-4 4 4 4m6-8 4 4-4 4m-2-10-2 12" />
              </svg>
              <span className="group-open:hidden">View code</span>
              <span className="hidden group-open:inline">Hide code</span>
              <span className="sr-only"> for {title}</span>
            </summary>
            <CodeBlock lang="js">{code}</CodeBlock>
          </details>,
          <p key={id + '-description'} className="mt-0">
            {description}
          </p>,
          <div
            key={id + '-preview'}
            style={{ '--demo-padding': padding + 'px' } as React.CSSProperties}
          >
            <Preview id={id} start={start} />
          </div>,
        ];
      })}
    </DocsArticle>
  );
}

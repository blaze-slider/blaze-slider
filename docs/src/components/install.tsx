import { CodeBlock, Version, Versions } from './code-block';

const commands = {
  npm: 'npm i blaze-slider',
  pnpm: 'pnpm add blaze-slider',
  yarn: 'yarn add blaze-slider',
  bun: 'bun add blaze-slider',
};

const script = `
<link
  rel="stylesheet"
  href="https://unpkg.com/blaze-slider@latest/dist/blaze.css"
/>
<script src="https://unpkg.com/blaze-slider@latest/dist/blaze-slider.min.js"></script>
`;

const versions = Object.entries(commands).map(([name, command]) => (
  <Version key={name} name={name}>
    <CodeBlock lang="bash">{command}</CodeBlock>
  </Version>
));

/** How to install Blaze Slider, with a tab for each package manager. */
export function Install({
  withScript,
}: {
  /** Adds a tab for using it from a script tag. */
  withScript?: boolean;
}) {
  return (
    <Versions legend="Install from">
      {withScript
        ? [
            ...versions,
            <Version key="script" name="script">
              <CodeBlock lang="html">{script}</CodeBlock>
            </Version>,
          ]
        : versions}
    </Versions>
  );
}

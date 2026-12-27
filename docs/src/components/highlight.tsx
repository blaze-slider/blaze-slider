import 'server-only';
import { Fragment } from 'react';
import { type BundledLanguage, codeToTokens } from 'shiki';

// The theme is made for white. These keep its hues, but are dark enough to read
// on the gray behind the code.
const darker = {
  '#999999': '#6b6b6b',
  '#a0ada0': '#667066',
  '#b07d48': '#8a5d2c',
  '#b56959': '#a35343',
  '#b5695977': '#a35343',
  '#ab5959': '#a65252',
  '#59873a': '#48702d',
  '#998418': '#776610',
};

export async function Highlight({
  code,
  lang,
}: {
  code: string;
  lang: BundledLanguage | 'text';
}) {
  const { tokens, fg } = await codeToTokens(code, {
    lang,
    theme: 'vitesse-light',
    colorReplacements: darker,
  });
  return tokens.map((line, row) => (
    <Fragment key={row}>
      {row > 0 && '\n'}
      {line.map(({ content, color }, index) =>
        color === fg || !content.trim() ? (
          <Fragment key={index}>{content}</Fragment>
        ) : (
          <span key={index} style={{ color }}>
            {content}
          </span>
        )
      )}
    </Fragment>
  ));
}

import 'server-only';
import { Fragment } from 'react';
import { type BundledLanguage, codeToTokens } from 'shiki';

// The theme is made for white. These keep its hues, but are dark enough to read
// on the gray behind the code.
const darker = {
  '#e36209': '#b54e07',
  '#d73a49': '#d02a3a',
  '#22863a': '#207d36',
  '#6a737d': '#666e78',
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
    theme: 'github-light',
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

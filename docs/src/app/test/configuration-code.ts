import type { BlazeConfig } from 'blaze-slider';
import { examples } from './cases';

const literal = (value: unknown) =>
  typeof value === 'string' ? `'${value}'` : String(value);

export function configurationCode(config: BlazeConfig) {
  const imports = new Set<string>();
  const blocks = Object.entries(config).map(([query, settings]) => {
    const key = query === 'all' ? query : literal(query);
    const lines = [`  ${key}: {`];
    for (const [name, value] of Object.entries(settings)) {
      if (name !== 'plugins') lines.push(`    ${name}: ${literal(value)},`);
    }
    if (settings.plugins) {
      const calls = settings.plugins.map((plugin) => {
        const { name, options } = examples.get(plugin)!;
        imports.add(name);
        if (name === 'effect') return 'fan';
        if (!options) return `${name}()`;
        const args = Object.entries(options).map(
          ([key, value]) => `${key}: ${literal(value)}`
        );
        return `${name}({ ${args.join(', ')} })`;
      });
      if (calls.join(', ').length < 45)
        lines.push(`    plugins: [${calls.join(', ')}],`);
      else
        lines.push(
          '    plugins: [',
          ...calls.map((call) => `      ${call},`),
          '    ],'
        );
    }
    return [...lines, '  },'].join('\n');
  });

  const code = [];
  if (imports.size)
    code.push(
      `import { ${[...imports].join(', ')} } from 'blaze-slider/plugins';`
    );
  if (imports.has('effect'))
    code.push(`const fan = effect((position) => {
  const p = Math.max(-1, Math.min(1, position));
  return {
    transform: \`rotate(\${18 * p}deg)\`,
    opacity: 1 - 0.3 * Math.abs(p),
  };
});`);
  code.push(`const config = {\n${blocks.join('\n')}\n};`);
  return code.join('\n\n');
}

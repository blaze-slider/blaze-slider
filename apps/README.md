# Examples

Small apps to try the slider in, one for each framework. They all do the same,
and use the build in `../blaze-slider/dist`.

From the root of the repo:

```bash
pnpm install
pnpm example:react
```

| Command                   | What it is                                        |
| ------------------------- | ------------------------------------------------- |
| `pnpm example:react`      | `blaze-slider/react`                              |
| `pnpm example:vue`        | `blaze-slider/vue`                                |
| `pnpm example:nuxt`       | `blaze-slider/vue`, rendered on a server first    |
| `pnpm example:svelte`     | `blaze-slider/svelte`                             |
| `pnpm example:sveltekit`  | `blaze-slider/svelte`, rendered on a server first |
| `pnpm example:solid`      | `blaze-slider/solid`                              |
| `pnpm example:solid-ssr`  | `blaze-slider/solid`, rendered on a server first  |
| `pnpm example:typescript` | `blaze-slider`, without a framework               |

Each of them builds the slider first. To see your changes to it right away, run
`pnpm -C blaze-slider dev` next to it.

To check all of them, build the slider, and run `pnpm --filter './apps/*' build`
and `pnpm --filter './apps/*' typecheck`.

The website in `../docs` is the example for React on a server.

# UI is built from shadcn.io's Base UI components on Tailwind

The UI is Tailwind v4 plus components copied into `src/components/ui/` from the [shadcn.io](https://www.shadcn.io) registry (`@shadcnio/base/<name>`), built on Base UI. They are not the official shadcn/ui components. The theme comes from shadcn preset `b2pR9xEi8` (zinc/red tokens, large radius, DM Sans, lucide icons). We use the Base UI variant because shadcn.io is moving its default to Base UI. The copied files are edited like app code, because they are meant to be customized, and must pass `pnpm run lint` and `pnpm run fmt`.

## Considered Options

- **MUI with Emotion.** This was the original UI. Themes lived in `src/themes/` (a dense default and a D&D palette with Cinzel and Mulish), and styling used `sx`. It was replaced in full. None of its fonts, palette, typography or spacing carried over.
- **Official shadcn/ui components.** The preset's `mira` style targets these. We left them out, so only the preset's tokens apply: shadcn.io components bring their own class strings through `tailwind-variants`.
- **shadcn.io's UI SDK variant.** This is shadcn.io's current default. We picked Base UI instead for the reason above.

## Consequences

- Every shadcn.io request needs a free-account token. `components.json` sends `Authorization: Bearer ${SHADCNIO_TOKEN}`, and the token lives in the gitignored `.env.local`. Without it, every item returns 401.
- `shadcn init` and `shadcn apply` install or reinstall official components. `init` added `button`, which was deleted. To change the preset later, run `shadcn apply <code> --only theme,font`. Run each `shadcn add` with `--dry-run` first, to confirm every file, including `registryDependencies`, comes from shadcn.io.
- Re-adding a component overwrites its lint fixes. Use `shadcn add --diff` and merge by hand. `dialog` and `dropdown-menu` had shadcn.io's `preview-frame` helper removed, because it exists only for shadcn.io's documentation iframes.
- lucide has no brand icons, so Google, GitHub, Facebook, X and Discord are inline SVGs in `src/components/icons/BrandIcons.tsx`.
- Light/System/Dark mode toggles the `.dark` class on `<html>` through `src/utils/themeMode.ts`, replacing MUI's `useColorScheme`.

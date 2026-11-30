# Hero layout experiment

- Original branch: `main`
- Pre-redesign checkpoint: `4da91d7`
- Experiment branch: `experiment/hero-layout`
- Local only: nothing pushed, merged, or deployed.

The checkpoint preserves the existing portfolio source, assets, dependency
lockfile, and existing deletions. Environment files, dependency folders, caches,
and generated output were excluded. The pre-existing generated
`src/routeTree.gen.ts` working-tree status was left alone.

## Compare layouts safely

Stop the dev server with Ctrl+C before switching. Save any later uncommitted
edits first (commit them or use `git stash push -u -m "Before hero comparison"`).
Do not switch while edits you want to keep are unsaved.

Preview the old layout:

```powershell
git switch --detach 4da91d7
npm run dev
```

Return to the new layout:

```powershell
git switch experiment/hero-layout
npm run dev
```

If you stashed edits, apply them only after returning to their original branch:
`git stash pop`. The exact checkpoint is available even if `main` later advances.

## Changes

The existing banner and clock are followed by a left-hand rounded portrait and
the mixed-case name. The name uses the existing TechText animation on wide
containers and readable wrapping text on narrow containers. Container queries
select 72px/120px portraits and compact/desktop type sizes. The existing animated
role, biography, and social destinations follow with tighter spacing.

## Verification

- TypeScript, targeted ESLint, and production build passed.
- Actual identity component mounted in an isolated browser fixture at container
  widths for 320, 375, 425, 980, and 1440px viewports: no horizontal overflow,
  portrait asset loaded, expected mobile/desktop heading modes.
- Both theme text colors and identity overflow checked programmatically.
- Full-page preview remained on the existing initialization loader. Screenshot
  capture required a visible desktop window and failed. Full-page visual
  alignment, portrait crop, live animations, clock placement, and real mobile
  Desktop site mode were not visually verified.

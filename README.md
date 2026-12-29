# alexconner.co.uk

My portfolio. Next.js, TypeScript, MDX and CSS Modules.

## Run it

```
npm install
npm run dev
```

You won't have the case study images and videos, so you'll see a ghost in their place. That's expected.

## Where things are

- `content/`: the words. One MDX file per case study or experiment, plus the homepage lists
- `components/`: shared parts, each with its own CSS
- `styles/`: design tokens, type styles and the two breakpoints
- `app/`: the pages and their addresses

## Add a case study

1. Add its images and videos to `public/media/<name>/` and to `content/media.json`, with their sizes.
2. Write `content/work/<name>.mdx`. Copy `freemarket.mdx` for the structure.
3. Add `app/work/<name>/page.tsx`, and a redirect from the old address in `next.config.mjs`.
4. Add it to the list in `scripts/share-images.mjs`, then run `npm run share` to make its picture for shared links.
5. Give every image alt text, and every recording a label and a description.

## Media

Images and videos are kept in Vercel Blob, not in this repo. Many of them belong to clients.

- `NEXT_PUBLIC_MEDIA_BASE` is the storage address. Leave it unset to use `public/media`, which Git ignores.
- `npm run media:push` uploads `public/media` to the Blob store. Run `vercel env pull` first.
- `npm run share` makes the pictures people see when they share a link. Upload them afterwards.
- `npm run claudio` brings the Super Claudio Brothers game and its themes over from its own repo. Run it after changing the game.
- `npm run media:check` lists any files that can't be found.

## Checks

- `npm run typecheck`
- `npm run slop`: fails on em dashes, eyebrow text, serifs and beige. Runs before every build.
- `npm test`: accessibility (WCAG 2.2 AA) at three sizes, layout from 320 to 1920, keyboard use, video controls and old addresses. The first time, run `npx playwright install chromium`.

## Reusing this

You're welcome to read the code and learn from it, but there's no licence, so please don't copy or republish it. That goes for the case studies, the pictures and the ghost too. The exception is DM Sans, which has its own open licence in `fonts/OFL.txt`.

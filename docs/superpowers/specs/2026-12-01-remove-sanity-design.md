# Remove Sanity

## Intent

Village 60 Plus is handing the site to another team. Sanity is still wired in, but the live pages no longer have one source of truth: photographs and the newer pages live in this repo, while older documents, settings, and SEO still load from Sanity when a project id is set. Remove Sanity. This repository becomes the only content source. A content change is a commit and a deploy. There is no Studio, no draft preview, and no publish webhook.

## Goals

- The site builds and renders with no Sanity project id, dataset, token, or network call.
- Copy that a page already renders from a React view stays in that view.
- Copy that a page still loads from Sanity is moved into TypeScript modules under `src/content/`, taken from `scripts/seed-data.ts`, which is the only copy of those documents in the repo.
- Photographs stay files in `public/`, attached with the existing `sitePhoto`, `withResidencePhotos`, and `withOraclePagePhotos` helpers.
- Phone, WhatsApp, email, head office, opening hours, emergency notice, and form recipients come from one settings module.
- Enquiry email (Resend), rate limiting (Upstash), maps, and analytics stay as they are.

## Non-goals

- Exporting or reading the live Sanity dataset. The dataset is not a source for this change.
- Rewriting pages whose views already own the words: Our story, Living and care index, Silver Roots, Destination Retirement, Look to the Future, Heritage, Grove, and Feedback.
- Replacing the Portable Text renderer. Residence stories, FAQs, and legal bodies keep the block shape `paragraphs()` already builds.
- A new CMS, a markdown pipeline, or an admin UI.
- Changing the visual design, routes, or the launch checklist of facts that are still unconfirmed.

## Anti-goals

- A site that builds only because missing Sanity content falls through to empty states.
- Two copies of the same paragraph, one in a view and one in `src/content/`.
- Marking seed filler as client-confirmed.

## Constraints

- Node 22, Next.js App Router, the current test commands (`npm test`, `npm run typecheck`, `npm run lint`, `npm run build`).
- Do not invent facts. `foundedYear` stays unset. The README launch checklist stays unchecked where it is unchecked.
- Contact numbers already asserted by the UI tests win over `scripts/seed-data.ts` where they disagree. See Approaches.
- Images rendered on the site use paths under `public/`. No `cdn.sanity.io` URLs.

## Approaches

1. **TypeScript modules in `src/content/`, then delete Sanity.** Matches how `src/lib/site-photos.ts` and the newer views already work. Types stay next to the data. No new dependency. This is the approach this spec uses.
2. **JSON files in the repo.** Same migration, weaker types, and the views would still need a loader. No benefit over modules.
3. **Leave Sanity and make the dataset public.** Drops the read token only. Studio, webhooks, the split with `public/`, and the handover account all remain. Rejected because the point is to stop using Sanity.

## Decisions

- **Where words live.** If a view component already contains the sentence, leave it. `src/content/` supplies only the documents pages still request from Sanity: site settings, residences, care services, the SAGE offering, legal pages, and the card fields home and contact still read (name, slug, summary, status).
- **Images.** `getResidence` returns the document after `withResidencePhotos`. The Oracle page then applies `withOraclePagePhotos`, as `src/app/(site)/oracle/page.tsx` does today. Care and offering card images use `photoForCare` and `photoForOffering`.
- **Home cards.** `home-view.tsx` keeps the swap that renders `HeritageCard` when the residence slug is `the-grove`. The Grove stays out of `/homes/[slug]`.
- **Contact values.** Use the numbers the header and form tests already expect, not the seed WhatsApp value:
  - phone `+94112504838`, display `+94 11 250 4838`
  - WhatsApp `+94741003994` (seed currently says `+94705914095`; that value is wrong for this site)
  - email `enquiries@village60plus.org`
  - head office `133/19, Nawala Road`, `Narahenpita`, `Colombo 05`, `Sri Lanka`
  - opening hours, response time, emergency notice, and the general form recipient: copy them from the `siteSettings` object in `scripts/seed-data.ts`
  - `foundedYear`: `null`
- **Legal and residence prose.** Copy the block text out of `scripts/seed-data.ts`. It remains unverified filler. Do not edit it for style.
- **Sitemap.** Build it from `src/lib/routes.ts` plus the static paths already appended in `sitemapEntries` (`/feedback`, `/look-to-the-future`, `/look-to-the-future/heritage`, `/look-to-the-future/grove`). Drop `_updatedAt`. Honour `noIndex` on a legal page when the seed document sets it.
- **Preview and revalidation.** Delete `/studio`, `/api/draft-mode/*`, `/api/revalidate`, `src/lib/revalidation.ts`, and the Sanity env vars. Pages are static from the repo.
- **What stays.** `@portabletext/react`. Resend, Upstash, Google Maps, GA, Search Console. `scripts/seed-data.ts` is deleted only after `src/content/` no longer needs it.

## Left to the builder

- File split inside `src/content/` as long as the function names in the plan stay stable.
- Whether `SanityImage` is renamed. The CDN branch and `@sanity/image-url` go either way. Local `asset.url` paths that start with `/` must keep rendering.
- Order of deleting seed scripts once the content modules contain the copy.

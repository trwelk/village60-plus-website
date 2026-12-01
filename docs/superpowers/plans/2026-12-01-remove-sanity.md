# Remove Sanity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve every page from this repository and delete Sanity, so the site builds with no project id, token, Studio, or `cdn.sanity.io` request.

**Architecture:** Add synchronous readers in `src/content/` for the documents pages still load from Sanity (settings, residences, care services, SAGE, legal pages). Leave views that already contain their own copy. Point the existing page loaders at the readers, then delete the Sanity client, schema, Studio, draft mode, and revalidation webhook.

**Tech Stack:** Next.js 16 App Router, TypeScript, Vitest, Playwright, `@portabletext/react` (kept). Sanity packages are removed, not replaced.

**Spec:** `docs/superpowers/specs/2026-12-01-remove-sanity-design.md`

## Global Constraints

- Node 22. Do not add a dependency. Do not call Sanity, and do not export the live dataset.
- Do not invent facts. `foundedYear` is `null`. Do not check off README launch-checklist items.
- WhatsApp is `+94741003994`. Phone display is `+94 11 250 4838`. Phone is `+94112504838`. Email is `enquiries@village60plus.org`. These beat `scripts/seed-data.ts`, whose WhatsApp value is `+94705914095`.
- Head office is `133/19, Nawala Road`, `Narahenpita`, `Colombo 05`, `Sri Lanka`.
- If a view already contains the sentence, do not copy that page into `src/content/`. Those views are Our story, Living and care index, Silver Roots, Destination Retirement, Look to the Future, Heritage, Grove, and Feedback.
- Residence, FAQ, and legal prose stays Portable Text blocks in the shape `paragraphs()` builds in `scripts/seed-data.ts`. Copy it. Do not rewrite it.
- Image `asset.url` values that the site renders start with `/`.
- `home-view.tsx` keeps the `the-grove` slug mapped to `HeritageCard`. `/homes/the-grove` stays a redirect. Oracle's canonical path stays `/oracle`.
- Resend, Upstash, Maps, GA, and Search Console env vars stay.

## File structure

- Create `src/content/settings.ts`. Site settings object and `getSiteSettings()`. One responsibility: contact, office, SEO default, form recipients.
- Create `src/content/residences.ts`. One residence record per `RESIDENCE_SLUGS` entry, photos applied with `withResidencePhotos`. `getResidence`, `listResidences`.
- Create `src/content/care.ts`. One record per `CARE_SERVICE_SLUGS`. `getCareService`, `listCareServices`.
- Create `src/content/offerings.ts`. Card fields for the three offering slugs, plus the SAGE document `OfferingRoute` still renders. `getOffering`, `listOfferings`.
- Create `src/content/legal.ts`. Privacy, terms, accessibility. `getLegalPage`.
- Create `src/content/sitemap.ts`. `sitemapGroups()` returns the `SitemapGroups` shape in `src/lib/seo.ts`.
- Modify the page loaders listed in Task 3 so they call those functions and stop importing `@/sanity/fetch`.
- Modify `src/components/media/SanityImage.tsx`, `src/components/media/VideoHero.tsx`, and `src/lib/seo.ts` so a local path is the only image URL.
- Delete `src/sanity/`, `src/app/(studio)/`, `src/app/api/draft-mode/`, `src/app/api/revalidate/`, `sanity.config.ts`, `sanity.cli.ts`, `src/lib/sanity-project.ts`, `src/lib/revalidation.ts`, and the seed scripts once nothing imports them.

## Review Focus

- A build with no `NEXT_PUBLIC_SANITY_PROJECT_ID` must still render residence and care cards. Today a missing id returns empty data on purpose. Task 3 pins this.
- The header WhatsApp link must use `94741003994`, not the seed number `94705914095`. Task 1 pins this.
- Home must show The Heritage and must not show a heading "The Grove". Task 3 pins this.
- Oracle's home summary must say ten rooms, not the stale eight-room sentence. Task 2 pins this.
- An image whose `asset.url` starts with `/` must render that path and must not call a CDN builder. Task 4 pins this.

---

### Task 1: Site settings module

**Files:**
- Create: `src/content/settings.ts`
- Test: `src/content/settings.test.ts`
- Modify: `src/lib/site-settings.ts` (type import only, after the test is green)

**Interfaces:**
- Consumes: `SiteAddress` fields already used by `formatAddress` in `src/lib/site-settings.ts` (`line1`, `line2`, `city`, `postcode`, `country`). `FormKind` from `src/lib/forms/kinds.ts`.
- Produces: `getSiteSettings(): SiteSettings` where `SiteSettings` has `brandName`, `tagline`, `legalName`, `foundedYear: null`, `phone`, `phoneDisplay`, `whatsapp`, `email`, `openingHours`, `responseTime`, `emergencyNotice`, `headOffice`, `formRecipients: Array<{ kind: FormKind; to: string[] }>`, `defaultSeo: { title: string; description: string }`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { recipientsFor } from '@/lib/site-settings';
import { getSiteSettings } from './settings';

describe('getSiteSettings', () => {
  const settings = getSiteSettings();

  it('uses the contact details the UI already expects', () => {
    expect(settings.phone).toBe('+94112504838');
    expect(settings.phoneDisplay).toBe('+94 11 250 4838');
    expect(settings.whatsapp).toBe('+94741003994');
    expect(settings.email).toBe('enquiries@village60plus.org');
    expect(settings.foundedYear).toBeNull();
    expect(settings.headOffice).toMatchObject({
      line1: '133/19, Nawala Road',
      line2: 'Narahenpita',
      city: 'Colombo 05',
      country: 'Sri Lanka',
    });
  });

  it('routes a general enquiry to the enquiries inbox', () => {
    expect(recipientsFor(settings, 'general', 'fallback@example.com')).toEqual(['enquiries@village60plus.org']);
  });

  it('keeps the emergency notice', () => {
    expect(settings.emergencyNotice).toContain('1990');
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/content/settings.test.ts`

Expected: FAIL because `src/content/settings.ts` does not exist.

- [ ] **Step 3: Implement `getSiteSettings()`**

Copy `openingHours`, `responseTime`, `emergencyNotice`, `legalName`, `tagline`, `brandName`, and `defaultSeo` from the `siteSettings` object in `scripts/seed-data.ts`. Use the phone and WhatsApp values from Step 1, not the seed WhatsApp. `formRecipients` is one general row to `enquiries@village60plus.org`, matching the seed. `foundedYear` is `null`.

Change `SiteSettings` in `src/lib/site-settings.ts` so it is this object type instead of `SITE_SETTINGS_QUERY_RESULT`. Keep `toSiteContact`, `recipientsFor`, `formatAddress`, and `contactFromSettings` working against the new type.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/content/settings.test.ts src/lib/site-settings.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/content/settings.ts src/content/settings.test.ts src/lib/site-settings.ts
git commit -m "feat: load site settings from the repo"
```

### Task 2: Catalog modules

**Files:**
- Create: `src/content/residences.ts`
- Create: `src/content/care.ts`
- Create: `src/content/offerings.ts`
- Create: `src/content/legal.ts`
- Test: `src/content/catalog.test.ts`

**Interfaces:**
- Consumes: `getSiteSettings` is not required here. `RESIDENCE_SLUGS`, `CARE_SERVICE_SLUGS`, `OFFERING_SLUGS`, `LEGAL_SLUGS` from `src/lib/routes.ts`. `withResidencePhotos` from `src/lib/site-photos.ts`. `ORACLE_HOME_SUMMARY` from `src/lib/oracle-copy.ts`. `paragraphs()` from `scripts/seed-data.ts` only as the shape to copy, not as a runtime import from a script into a page. Prose is inlined into `src/content/` and the seed import is not used by app code.
- Produces:
  - `getResidence(slug: string): (ResidenceContent & { _id: string }) | null`
  - `listResidences(): Array<ResidenceContent & { _id: string }>`
  - `getCareService(slug: string): (CareDetail & { _id: string }) | null`
  - `listCareServices(): Array<CareDetail & { _id: string }>`
  - `getOffering(slug: string): { slug: string; name: string; summary: string; status: string; heroImage: CmsImage | null; body?: PortableTextBlock[] | null } | null`
  - `listOfferings(): Array<{ slug: string; name: string; summary: string; status: string; heroImage: CmsImage | null }>`
  - `getLegalPage(slug: string): { title: string; body: PortableTextBlock[]; lastReviewed: string | null; noIndex: boolean } | null`

`ResidenceContent` is the type in `src/app/(site)/homes/[slug]/view.tsx`, plus `_id`. `CareDetail` is the type in `src/app/(site)/living-and-care/[slug]/view.tsx`, plus `_id`. `_id` equals the slug so `toResidenceCards` and `toCareCards` keep the row. Addresses use `verifiedResidenceAddress` from `src/lib/residence-addresses.ts`. Hero, gallery, and room images come from `withResidencePhotos` and `photoForCare` / `photoForOffering`, never from seed asset ids.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { CARE_SERVICE_SLUGS, LEGAL_SLUGS, RESIDENCE_SLUGS } from '@/lib/routes';
import { ORACLE_HOME_SUMMARY } from '@/lib/oracle-copy';
import { getCareService, listCareServices } from './care';
import { getLegalPage } from './legal';
import { getOffering, listOfferings } from './offerings';
import { getResidence, listResidences } from './residences';

describe('content catalog', () => {
  it('lists every residence slug and keeps Oracle at ten rooms', () => {
    expect(listResidences().map((item) => item.slug)).toEqual([...RESIDENCE_SLUGS]);
    expect(getResidence('oracle')?.summary).toBe(ORACLE_HOME_SUMMARY);
    expect(getResidence('missing')).toBeNull();
  });

  it('points residence images at files in this repo', () => {
    for (const residence of listResidences()) {
      expect(residence.heroImage?.asset?.url ?? '').toMatch(/^\//);
    }
  });

  it('lists every care service and offering', () => {
    expect(listCareServices().map((item) => item.slug)).toEqual([...CARE_SERVICE_SLUGS]);
    expect(getCareService('nope')).toBeNull();
    expect(listOfferings().map((item) => item.slug)).toEqual(['silver-roots', 'destination-retirement', 'sage']);
    expect(getOffering('sage')?.name).toBeTruthy();
  });

  it('gives each legal page a body', () => {
    for (const slug of LEGAL_SLUGS) {
      const page = getLegalPage(slug);
      expect(page?.title).toBeTruthy();
      expect(page?.body.length).toBeGreaterThan(0);
    }
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/content/catalog.test.ts`

Expected: FAIL because the modules do not exist.

- [ ] **Step 3: Implement the four modules**

Lift names, summaries, status, rooms, capabilities, FAQs, and legal bodies from `scripts/seed-data.ts`. Apply `withResidencePhotos` inside `getResidence` and `listResidences`. Apply `photoForCare` on care heroes and `photoForOffering` on offering heroes. Do not import `@/sanity/*`.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/content/catalog.test.ts src/lib/site-photos.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/content/residences.ts src/content/care.ts src/content/offerings.ts src/content/legal.ts src/content/catalog.test.ts
git commit -m "feat: store residence, care, and legal copy in the repo"
```

### Task 3: Point pages at the catalog

**Files:**
- Create: `src/content/sitemap.ts`
- Modify: `src/app/sitemap.ts`
- Modify: `src/lib/site-chrome.ts`
- Modify: `src/lib/forms/submit.ts`
- Modify: `src/lib/env.ts`
- Modify: `src/lib/env.test.ts`
- Modify: `src/app/(site)/page.tsx`
- Modify: `src/app/(site)/homes/page.tsx`
- Modify: `src/app/(site)/homes/[slug]/page.tsx`
- Modify: `src/app/(site)/oracle/page.tsx`
- Modify: `src/app/(site)/contact/page.tsx`
- Modify: `src/app/(site)/find-the-right-care/page.tsx`
- Modify: `src/app/(site)/living-and-care/page.tsx`
- Modify: `src/app/(site)/living-and-care/[slug]/page.tsx`
- Modify: `src/app/(site)/our-story/page.tsx`
- Modify: `src/app/(site)/[legalSlug]/page.tsx`
- Modify: `src/app/(site)/offering-route.tsx`
- Modify: `src/app/(site)/silver-roots/page.tsx` only if it still calls `offeringMetadata` that fetches Sanity. Metadata fallbacks already in that file and in `offering-route.tsx` `COPY` stay. The Silver Roots, Destination Retirement, Our story, and Living and care index views stay the components they are now.
- Modify: `e2e/home.spec.ts`
- Test: `src/content/sitemap.test.ts`
- Test: `src/lib/site-chrome.test.ts`

**Interfaces:**
- Consumes: `getSiteSettings`, `getResidence`, `listResidences`, `getCareService`, `listCareServices`, `getOffering`, `listOfferings`, `getLegalPage`.
- Produces: `sitemapGroups(): SitemapGroups` with one entry per page slug in `PAGE_SLUGS`, each residence except `the-grove`, each care slug, and each offering slug. `noIndex` comes from `getLegalPage`. No `_updatedAt`.

- [ ] **Step 1: Write the failing tests**

`src/content/sitemap.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { sitemapEntries } from '@/lib/seo';
import { sitemapGroups } from './sitemap';

describe('sitemapGroups', () => {
  const urls = sitemapEntries('https://www.village60plus.lk', sitemapGroups()).map((entry) => entry.url);

  it('includes the repo routes and skips the Grove home url', () => {
    expect(urls).toContain('https://www.village60plus.lk/');
    expect(urls).toContain('https://www.village60plus.lk/homes/serenity');
    expect(urls).toContain('https://www.village60plus.lk/oracle');
    expect(urls).toContain('https://www.village60plus.lk/living-and-care/respite-care');
    expect(urls).toContain('https://www.village60plus.lk/sage');
    expect(urls).toContain('https://www.village60plus.lk/look-to-the-future');
    expect(urls).not.toContain('https://www.village60plus.lk/homes/the-grove');
  });
});
```

`src/lib/site-chrome.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { getSiteChrome } from './site-chrome';

describe('getSiteChrome', () => {
  it('reads contact details from the repo', async () => {
    const chrome = await getSiteChrome();
    expect(chrome.contact.phoneDisplay).toBe('+94 11 250 4838');
    expect(chrome.foundedYear).toBeNull();
  });
});
```

In `e2e/home.spec.ts`, delete the `projectId` / `seeded` skip. The test still expects a visible "The Heritage" heading and zero headings named "The Grove".

In `src/lib/env.test.ts`, delete the assertions on `sanityProjectId` and `sanityDataset`.

- [ ] **Step 2: Run the unit tests to verify they fail**

Run: `npx vitest run src/content/sitemap.test.ts src/lib/site-chrome.test.ts`

Expected: FAIL because `sitemapGroups` does not exist and `getSiteChrome` still depends on Sanity.

- [ ] **Step 3: Rewire loaders and env**

Replace every `fetchPublished` call in the files listed above with the catalog functions. Oracle's page still calls `withOraclePagePhotos` on `getResidence('oracle')`. Residence and care `generateStaticParams` stay on `residenceStaticParams` and `careStaticParams`. Unknown slugs still call `notFound()`.

`getPublicEnv` returns `siteUrl`, `gaId`, `mapsKey`, and `gscVerification` only. Remove `sanityProjectId` and `sanityDataset`. Remove `isSanityProjectConfigured` from these loaders.

`getServerEnv` drops `sanityReadToken`, `previewSecret`, and `revalidateSecret`.

`submitEnquiry` loads recipients from `getSiteSettings().formRecipients`.

`src/app/sitemap.ts` returns `sitemapEntries(getPublicEnv().siteUrl, sitemapGroups())`, so `/feedback` and the Look to the Future paths that `sitemapEntries` already appends stay on the map.

Metadata functions use the fallback title and description already written in each page file. They may attach `defaultSeo` from settings only on the home page. They do not fetch.

Our story, Living and care index, Silver Roots, and Destination Retirement still render their current view components and do not read residence or page bodies from `src/content/`.

- [ ] **Step 4: Run the tests**

Run: `npx vitest run src/content/sitemap.test.ts src/lib/site-chrome.test.ts src/lib/env.test.ts src/lib/forms/process.test.ts src/app/(site)/home-view.test.tsx`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/content/sitemap.ts src/content/sitemap.test.ts src/app src/lib/site-chrome.ts src/lib/site-chrome.test.ts src/lib/forms/submit.ts src/lib/env.ts src/lib/env.test.ts e2e/home.spec.ts
git commit -m "feat: render pages from repo content"
```

### Task 4: Local images only

**Files:**
- Modify: `src/components/media/SanityImage.tsx`
- Modify: `src/components/media/SanityImage.test.tsx`
- Modify: `src/components/media/VideoHero.tsx`
- Modify: `src/lib/seo.ts`
- Test: existing `src/components/media/SanityImage.test.tsx` and `src/lib/seo` tests if present

**Interfaces:**
- Consumes: `CmsImage` with `asset.url` starting with `/`.
- Produces: `SanityImage` renders `src={asset.url}` for that path. No import from `@sanity/image-url` or `@/sanity/image` remains under `src/components` or `src/lib`. Open Graph image URLs in `seo.ts` use the same local path, made absolute with `siteUrl`.

- [ ] **Step 1: Write the failing test**

Add a case to `SanityImage.test.tsx`: an image `{ alt: 'Verandah', asset: { url: '/homes/hero.jpg' } }` renders an `img` whose `src` is `/homes/hero.jpg` and whose `src` does not contain `cdn.sanity.io`.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/components/media/SanityImage.test.tsx`

Expected: FAIL if the component still builds a CDN URL, or PASS if the local branch already exists. If it already passes, still do Step 3 so the CDN branch and the `urlFor` import are gone. Do not skip the deletion because the old test was green.

- [ ] **Step 3: Delete the CDN branch**

`SanityImage` uses `asset.url` directly when it starts with `/`, and returns null otherwise. `VideoHero` uses `poster.asset.url` the same way. `seo.ts` builds the social image from that local URL plus `siteUrl`. Remove the `@sanity/image-url` imports.

- [ ] **Step 4: Run the tests**

Run: `npx vitest run src/components/media/SanityImage.test.tsx src/lib/seo.test.ts`

Expected: PASS. If `src/lib/seo.test.ts` does not exist, run the SanityImage test only.

- [ ] **Step 5: Commit**

```bash
git add src/components/media/SanityImage.tsx src/components/media/SanityImage.test.tsx src/components/media/VideoHero.tsx src/lib/seo.ts
git commit -m "feat: serve images from public files"
```

### Task 5: Delete Sanity

**Files:**
- Delete: `src/sanity/`
- Delete: `src/app/(studio)/`
- Delete: `src/app/api/draft-mode/`
- Delete: `src/app/api/revalidate/`
- Delete: `sanity.config.ts`
- Delete: `sanity.cli.ts`
- Delete: `src/lib/sanity-project.ts`
- Delete: `src/lib/revalidation.ts`
- Delete: `src/lib/revalidation.test.ts`
- Delete: `scripts/seed.ts`
- Delete: `scripts/seed-assets.ts`
- Delete: `scripts/seed-data.ts`
- Delete: `scripts/seed-data.test.ts`
- Delete: `scripts/placeholder-report.ts`
- Delete: `scripts/publish-client-photos.ts`
- Delete: `src/sanity/image.test.ts` (gone with `src/sanity/`)
- Modify: `package.json`
- Modify: `next.config.ts`
- Modify: `.env.example`
- Modify: `.github/workflows/ci.yml`
- Modify: `vitest.setup.ts`
- Modify: `README.md`

**Interfaces:**
- Consumes: Tasks 1–4. Nothing under `src/` or `scripts/` may import `sanity`, `next-sanity`, `@sanity/*`, or `@/sanity`.
- Produces: `npm run typecheck` succeeds. `package.json` has no `sanity`, `next-sanity`, `@sanity/client`, `@sanity/image-url`, `@sanity/vision`, or `styled-components` dependency, and no `seed`, `typegen`, or `report:placeholders` script. CI runs `npm run e2e` on every push with only `NEXT_PUBLIC_SITE_URL`. The smoke-vs-full split that checks for a Sanity secret is gone.

- [ ] **Step 1: Confirm nothing still imports Sanity**

Run: `rg -n "from '@/sanity|from \\\"@/sanity|next-sanity|@sanity/|sanity/" src scripts --glob '!docs/**'`

Expected: no matches. If a match remains, move that caller onto `src/content/` before deleting files. Do not leave a stub client.

- [ ] **Step 2: Delete the files and the dependencies**

Remove the files listed above. Remove the Sanity and `styled-components` dependencies from `package.json` and refresh the lockfile with `npm install`. Remove `images.remotePatterns` for `cdn.sanity.io` from `next.config.ts`. Strip Sanity keys from `.env.example` and the Sanity stubs from `vitest.setup.ts`. Rewrite the Sanity setup, preview, webhook, and seed sections of `README.md` so the content source is `src/content/` and `public/`. Keep the launch checklist.

- [ ] **Step 3: Typecheck, unit test, and build**

Run: `npm run typecheck && npm test && npm run build`

Expected: all three succeed with no `NEXT_PUBLIC_SANITY_PROJECT_ID` in the environment. Build must not require a Sanity project id.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: remove Sanity from the site"
```

Before `git add -A`, check `git status` and do not stage `.env.local` or anything under `scripts/.stock-cache`.

---

## Self-review

- Spec coverage: settings, catalog, page rewire, local images, and deletion each have a task. Designed views are named as files that must keep their current components. Live dataset export is excluded in the constraints.
- The Grove redirect and the Heritage card stay in existing code. Task 3's e2e test is the check that the card swap still happens after the data source changes.
- `getSiteSettings` and `sitemapGroups` names match across tasks.
- Portable Text stays. Seed scripts are deleted only in Task 5, after the catalog no longer needs them as a reading source.

## Execution note

Do not start Task 5 until Task 3's unit tests pass. An earlier deletion leaves the pages on empty-state fallbacks, which is the failure this plan exists to avoid.

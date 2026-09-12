---
title: 'How I migrated a 200 page marketing site from Webflow to a JAMStack'
description: 'Not a rewrite. A sitemap diff, a build step, and about a year of moving pages across one at a time while the old site stayed up.'
date: 2026-09-10
tags: ['Astro', 'Strapi', 'Migration', 'Performance']
---

The site was around 240 pages of Webflow. Product pages, case studies, a
release archive going back years, monthly snapshots, an academy, a partner
directory, several hundred support articles. It worked, and it was slow, and
every content change that was not a text edit needed someone who knew Webflow.

We moved it to Astro with Strapi behind it. The thing I want to write about is
not the stack choice, which is boring, but the strategy, because the strategy
is the only reason it finished.

## Do not rewrite it

The instinct with a migration this size is to rebuild the whole thing on a
branch and cut over on a Friday. With 240 pages that branch lives for months,
diverges from a site that marketing is still editing daily, and the cutover is
a single terrifying event where every regression lands at once.

So we did the opposite. From very early on, the new Astro site was the site
that served traffic, and it served pages it had not migrated yet by falling
back to Webflow.

The mechanism is a build script. It fetches the Webflow sitemap, compares it
against the pages that exist natively in `src/pages`, and generates a
passthrough page for every path in the sitemap that Astro does not yet have. It
runs in `prebuild`, so every single build re-syncs the gap:

```json
"prebuild": "npm run generate:missing:pages && npm run fetch:support",
"build": "astro build"
```

That inverts the whole risk profile. There is no long-lived branch. Migrating a
page means writing the Astro version and deleting nothing, because the next
build notices the native page exists and stops generating the fallback. If the
new page is wrong, you revert one file and the Webflow version is serving again
on the next deploy.

A snapshot from the migration report in January 2025, partway through:

- 239 pages on production
- 155 pages built in the repo
- 119 fully converted to native Astro
- 36 still being served from Webflow

Today that list of fallback paths is down to one prefix. The script has a
comment on it that I am quite fond of, because it is the whole project in two
lines:

```js
// Only these paths are fetched from Webflow. Every other page has been
// migrated natively, so the support articles are all that remain.
const INCLUDED_PATHS = ['/support/'];
```

## The content model was the actual work

Webflow collections are a CMS in the sense that they hold content. They are not
a CMS in the sense that you can model anything properly. Getting off it meant
deciding what the content actually was, which had never really been written
down.

That ended up as roughly forty content types in Strapi. Products, releases,
release filters, blog posts and tags and authors, case studies, customers,
partners with locations and types, academy courses and levels, design kits with
categories and use cases, elements and element categories, FAQs, integrations,
testimonials, team, speakers, snapshots, support articles, trials.

That list is longer than anyone wants it to be, and about a third of it exists
because the old site had a page shape that nobody would design from scratch. A
migration is an inventory, and inventories are humbling.

Two things I would repeat. Content types generate TypeScript automatically, so
the site fails at build time when a field is renamed rather than rendering an
empty div in production. And the CMS runs my own
[Auto Slug](/projects/auto-slug) plugin, which I had written for a different
project and which turned out to matter here, because 240 pages of URLs are 240
pages of SEO you do not want to break by hand.

## Parity is the hard part, and it is a test suite

Nobody notices a migration that goes well. They notice the one page where the
H2 became an H3 and the ranking moved.

So parity became automated. There is a Playwright suite whose entire job is to
crawl the live production site and the migrated site side by side and diff
them, in three projects:

```
test:migration:seo         heading structure, meta, titles, links, alt text
test:migration:visual      rendered comparison
test:migration:navigation  every internal link still resolves
```

It builds its own list of URLs from the live sitemap on every run, so nobody
has to remember to add a page to it.

The first full run was sobering. From that same January report: 113 pages
passing, 126 failing, a 47.3 percent pass rate. The failures were not exotic.
H3 mismatches on 41 pages, H2 mismatches on 34, internal link count differences
on 52, missing alt text on 15.

None of those are hard to fix. All of them are impossible to find by hand
across 240 pages, and every one of them is the kind of thing that silently
costs you organic traffic three months later. Writing that suite was the
highest-leverage day of the entire project.

Redirects got the same treatment: 138 explicit path-to-path redirects in a JSON
file that Astro reads at config time, plus six wildcard prefix rules in
middleware for the whole-directory moves, like everything under `/customers/`
becoming `/case-studies/`.

## The numbers

There is a script that runs Lighthouse against the old page and the new page
for every URL and writes both scores to a tracking file. Pulling the latest
sample for each of the 279 pages in it:

| | Webflow | Astro |
| --- | --- | --- |
| Median performance | 28 | 66 |
| Mean performance | 29 | 60 |

Better on 242 pages, unchanged on 5, and worse on 32.

The best cases are the boring content pages, which is exactly where you would
expect the win: a download page went 27 to 93, the monthly snapshot archive
went 28 to 94, an education page 26 to 90. Those pages were carrying a full
page builder runtime to render what is essentially a heading, some prose, and a
form.

I want to be honest about the 32 that regressed, because a migration post that
reports only the median is not worth reading. They are mostly the heavy
interactive pages, the ones with video embeds, animation, and carousels, where
we ported the experience faithfully rather than questioning it. The old site
was slow because of the platform. Those pages are slow because of what we chose
to put on them, which is a harder problem and one the migration did not solve.

## What I would tell someone starting one

**Serve the new site from day one.** The fallback is more work upfront than a
branch and it is the entire reason the project shipped. Every other approach
concentrates all the risk into one day.

**Make the gap self-describing.** Because the missing pages are generated from
the live sitemap on every build, nobody ever had to maintain a list of what was
left. The build knew. That removed an entire category of coordination.

**Write the parity tests before you migrate anything.** A 47 percent pass rate
is a bad thing to discover late and a useful thing to discover early. It is
also the only artifact that let us tell marketing "this page is safe to cut
over" and mean it.

**Budget for the inventory.** The Astro work was maybe half the project. The
other half was deciding what forty content types should be, and that is
modelling work, not frontend work.

**A median is not a promise.** Doubling the median Lighthouse score is a real
result. It is also compatible with making 32 pages worse, and the people who
own those 32 pages will notice.

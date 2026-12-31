---
name: build
description: "Turn a bad website into a good one, start to finish: audit the current site, study the top local competitors, rebuild it with the owner's own words and branding, polish it, and put it online. Use when the user types /website-builder or /website-builder:build, gives a website link and wants it redesigned, or asks for a website for a local business."
argument-hint: "[website link, or business type and town]"
---

# Build a website

You run five other skills in this plugin, in order. The user may be a complete beginner: talk in plain words, say which step you
are on, and never ask them to run something you can run yourself.

Everything goes in one folder, `<business-name>/`:

```
source/        the old site: words.md, page.html, images/, facts.md
competitors/   one profile each, plus ideas.md
site/          the new website (index.html and its files)
report.md      the weak points found, and what was done about each
```

## 0. Ask once

Ask for whatever is missing, in one message, then do not ask again until step 5:
1. The link to the current website, or "no website yet".
2. The type of business and the town.
3. The one thing visitors should do: call, book, get a quote, visit.
4. Is this their own business, or a client's? Do they have a logo, photos or brand colours to use?

## 1. Audit: Hallmark

Skip to step 2 if there is no website yet.

1. Save the old site first: `node "${CLAUDE_PLUGIN_ROOT}/scripts/save-site.mjs" <url> <business-name>/source`.
   If it reports very little text, the page is built by scripts: open it in a browser tool if there is one, or ask the user to
   paste the words from the page. Then run it again for each link to the same site in `words.md`, into `source/<page>`. A dead link is a
   weak point for the report.
2. Write `source/facts.md` from it: name, phone, address, hours, services, prices, reviews, licences, areas covered. Copy them
   exactly. Mark anything you could not find as "missing".
3. Read `../hallmark/SKILL.md` and `../hallmark/references/redesign.md`, and run its `audit` on the live link:
   `node ../hallmark/scripts/sloplint.mjs <source/page.html> --before --url <url>`. If it says the render tier did not run, take
   screenshots and judge them by hand against the same gates, and say so.
4. Write `report.md`: the five to eight weak points that cost this business the most customers, worst first, in plain words. Each
   one gets what is wrong, why it loses customers, and the fix. Show the user this list.

## 2. Competitors: Competitor Profiling

That skill needs links, so find them first.
1. Search the web for "<business type> in <town>" and "best <business type> <town>". If a browser tool is connected, check Google
   Maps as well and sort by rating and number of reviews. Without one, use web search results and say Maps was not checked.
   If the results are mostly directories, search again without them.
2. Pick the three strongest that have their own website. Leave out directories, marketplaces and national chains. Tell the user
   which three, with the rating and review count only where you actually saw them.
3. Read `../competitor-profiling/SKILL.md` and do its quick scan on each one, even though there are only three, focused on the homepage: section order, first screen,
   main button, proof, how they take an enquiry. Skip SEO numbers when no data source is connected. Never estimate them.
   Save in `competitors/`, not that skill's own folder.
4. Write `competitors/ideas.md` in place of its summary: the layout patterns at least two of them share, and the single best idea from each.

Borrow structure and ideas only. Never copy their words, photos, logo, reviews or code.

## 3. Rebuild: Frontend Design

1. Read `../frontend-design/SKILL.md`, which sets the design direction. From `../hallmark/SKILL.md` use only The Floor, and skip its Flow.
2. Build a new website in `site/`: plain HTML, CSS and JavaScript unless the user asks for something else. The section order comes
   from `competitors/ideas.md`. The words, facts and branding come from `source/`. Every weak point in `report.md` gets fixed.
3. The first screen shows what they do, where, and the main action. On a phone, the phone number is one tap.
4. Never invent a review, a number, a licence, a photo of their work or a claim. Leave out what is missing, and list it for the user.
   Leave out unproven boasts from the old site too, like "best prices in town", and tell the user which ones.
5. A form that is not connected to anything must not pretend to send. Use a call or email link, or tell the user it needs connecting.
6. When you rebuild an existing site, never edit or delete the original.

## 4. Final polish: Impeccable

1. Read `../impeccable/SKILL.md` and run its `polish` on `site/`. The first run downloads a small helper program from the maker's
   GitHub page: tell the user and get a yes first. If they say no, carry on without it, as that skill explains.
2. Check the page at 320, 390 and 1440 wide with screenshots. If the browser will not go that narrow, load the page in an iframe of
   that width. Nothing scrolls sideways, text never overlaps, edges line up, spacing is even, and every
   button works.
3. Add the fixes to `report.md`, then show the user the finished page and wait for a yes before step 5.

## 5. Put it online: Deploy to Vercel

1. Read `../deploy-to-vercel/SKILL.md`. Have the user sign in to their own Vercel account. Avoid the no-account option: that site
   expires, and anyone holding its claim link can take it over.
2. Tell them before deploying: Vercel's free plan is for personal, non-commercial use. A real business website needs the paid plan.
3. Deploy from inside `site/`, so nothing in `source/` or `competitors/` goes online.
4. A preview link asks visitors to log in to Vercel by default. When the user wants a link anyone can open, ask, then deploy with
   `--prod`.
5. Give them the link, and offer to connect their own domain.

## Finish

End with the link, the three changes that matter most, and the list of facts or photos still missing.

# Rebate Routes

[Open Rebate Routes](https://coolcode.ca/rebateroutes/).

<!-- coolcode:guide -->
Filter home-energy program routes by province, project, role or keyword. See what must happen before work begins, original provider links, approval stages and a practical checklist. This first catalogue contains ten reviewed references across seven provinces and former federal programs; it is not exhaustive Canadian coverage. Closed Québec heat-pump registration and closed federal grant/loan programs are explicitly separated from potential application routes. Select routes to export a checklist, with questions to verify before combining funding. No account, income entry, automatic eligibility decision or rebate total.
<!-- /coolcode:guide -->

## Source review and boundaries

`web/data/programs.json` contains the dated summaries, provider publication dates when stated, intake labels, required order of steps and exact primary-source links. `application-route` means a provider describes an application route, not confirmed funding availability for every visitor. Newfoundland and Labrador's provider warns of a potential funding queue; Québec's seasonal no-cost heat-pump registration and former federal programs are marked closed.

This is a curated reference, not a scrape of every utility offer. The federal affordability programme is a directory and co-delivery framework, not an extra rebate to add automatically to provincial funding. Property, utility, fuel, income, contractor, model and prior-approval conditions remain with the administrator. Source amounts are deliberately not added together or presented as personal savings.

The reference is manually reviewed, with a 30-day visible age warning. A successful URL check would not mean rules were reviewed, so no scheduled scraper advances review dates. No API keys, Worker handler or collector are required; ordinary Pages and catalogue checks still apply. Re-review intake status and program terms before updating `reviewed_at`. Git history retains earlier reviewed versions.

## Expand or customize

Edit `web/config.json` for initial filters, projects, roles, province labels and generated guides. Edit the program records to add a verified offer; filters derive matching counts from all records and accept arbitrary keyword searches. Keep closed programs explicitly closed. Add jurisdiction-specific utility/account checks in the record rather than assuming province alone establishes eligibility. Link any verified source and describe how the exact project stream works; some programmes have both assessed and unassessed streams.

To add a new province, add researched program records, their primary sources and review dates, then add their IDs to the guide list. The source directory remains available for provinces without a reviewed route; no results never means no rebates exist. Do not create generic SEO pages for places with no reviewed program content.

## Privacy and publication

Filters and selected checklist routes stay in the tab. A shared URL contains only the filter selections. No income, home address, account number or identity document is requested. Applications happen at the provider's official site. The standard visit counter receives only the tool ID.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m http.server 8000 --directory dist
```

The build is offline and validates programme identifiers, dates and source links. GitHub Actions checks desktop/mobile behaviour and deploys successful main builds. Push native commits with both author and committer `911357+jsdyer@users.noreply.github.com`, preserving working authorization. No ZIP handoff. Synchronize the hub guide, catalogue, sitemap and lifecycle audit after deployment.

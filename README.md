# Rebate Routes

[Open Rebate Routes](https://coolcode.ca/rebateroutes/).

<!-- coolcode:guide -->
Filter home-energy program routes by province, project, role or keyword. See what must happen before work begins, original provider links, approval stages and a practical checklist. The reviewed catalogue contains ten reviewed references across seven provinces and former federal programs; it is not exhaustive Canadian coverage. Closed Québec heat-pump registration and closed federal grant/loan programs are explicitly separated from potential application routes. Select routes to export a checklist, with questions to verify before combining funding. No account, income entry, automatic eligibility decision or rebate total.
Open the Canada-wide directory for additional RebateHub listings. Try BC, heat pumps and the explicit condo filter. Review waitlists, intake changes, deadlines and local conditions. Each listing links to its provider and stays separate from the checklist.
<!-- /coolcode:guide -->

## Using the project checklist

Choose a province, project and role. Use **Find routes** to apply a keyword and move to the matching programs. **Clear all filters** shows the whole reviewed catalogue. **Load example** restores the configured defaults. The separate directory shortcut counts open or closing-soon listings by province and upgrade only. It labels the wider search when no equivalent upgrade category is available. Check the listing’s geographic restrictions and terms directly with its provider.

Select **Include in my checklist**, then **View checklist**. Tick completed application steps as you review each program. The text download includes your check marks, program warnings, conditions to verify, source links and questions about combining programs. Progress is a personal reminder only. Removing a route or changing province, project or role removes it from the download. Selecting the same route again restores its step marks until you reload or leave the page. Copied filter links contain no check marks or program selections.

## Source review and boundaries

`web/data/programs.json` contains the dated summaries, provider publication dates when stated, intake labels, required order of steps and exact primary-source links. `application-route` means a provider describes an application route, not confirmed funding availability for every visitor. Newfoundland and Labrador's provider warns of a potential funding queue; Québec's seasonal no-cost heat-pump registration and former federal programs are marked closed.

This is a curated reference, not a scrape of every utility offer. The federal affordability programme is a directory and co-delivery framework, not an extra rebate to add automatically to provincial funding. Property, utility, fuel, income, contractor, model and prior-approval conditions remain with the administrator. Source amounts are deliberately not added together or presented as personal savings.

The reference is manually reviewed, with a 30-day visible age warning. A successful URL check would not mean rules were reviewed, so no scheduled scraper advances review dates. The checklist has no automatic intake updates. Re-review intake status and program terms before updating `reviewed_at`. Git history retains earlier reviewed versions.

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


## Weekly national directory

[All Canada](https://coolcode.ca/rebateroutes/#offers?status=) and [BC condo heat pumps](https://coolcode.ca/rebateroutes/#offers?region=BC&project=heat-pumps&condo=1) open the separate index. Source: [RebateHub.ca](https://rebatehub.ca/data), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). CoolCode selects fields, groups results and highlights changes. Every listing retains its provider link, original listing and last verification date. The condo switch shows entries explicitly tagged condo, a narrow subset. A blank preapproval field means to check with the provider. The administrator’s current terms control. Checklists come only from the separate manual reviews.

Run `python3 scripts/rebatehub.py` to check the [full JSON](https://rebatehub.ca/data/rebates.json). The Pages job runs this on Tuesdays at 11:26 UTC and on manual dispatch. Normal builds use saved files. Validation rejects missing records, unsupported links, changed licence terms and older editions. Check failures stop publication and keep the previous deployment. A successful check updates `web/data/rebate-status.json` and the reduced snapshot. The last observed changes persist until another tracked field changes, including new IDs, intake, deadlines, assessments, source links, coverage and summaries. Verification dates alone do not trigger a change. Removed rows have unknown status. No pre-baseline changes are implied. Full snapshots are retained in Git.

To adjust comparison fields edit FIELDS and CHANGE in scripts/rebatehub.py. Run the tests and build before publishing both files. Do not advance the separate reviewed dates for a successful directory check. Refresh schedule guard with `python3 scripts/add_schedule_guard.py --repository jsdyer/rebateroutes .github/workflows/pages.yml` if the workflow changes. The hub checks the ISO checked_at field at /rebateroutes/data/rebate-status.json separately from publisher and manual review dates.

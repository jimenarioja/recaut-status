# Recaut status page

`index.html`, `history.html`, `i18n.js` and `img/` (Recaut icons) (English by default, Spanish switch) are the pages published at https://status.recaut.com (branch `gh-pages`). It reads the
checks that Upptime writes in `history/` and draws 90 days of daily bars. The `Static Site CI`
workflow is disabled so it does not overwrite this page; to publish a change, copy this file to
the `gh-pages` branch with the `CNAME` file.

## False outages from GitHub runners

Some GitHub runners cannot connect to our hosting. `scripts/confirm_outage.py` runs before each
check in `uptime.yml` and `response-time.yml` and asks three independent locations before an outage
is recorded. If a workflow is regenerated from the Upptime template, add that step again.

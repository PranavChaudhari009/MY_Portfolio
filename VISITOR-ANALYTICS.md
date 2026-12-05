# Visitor analytics on Vercel

Enable Web Analytics for the deployed project in Vercel.

Set these **server-side** environment variables for Production:

- `VERCEL_ANALYTICS_TOKEN`: Vercel API token with access to the project's Web Analytics.
- `VERCEL_ANALYTICS_PROJECT_ID`: the `prj_…` project ID.
- `VERCEL_ANALYTICS_TEAM_ID`: the `team_…` owning team ID.

Redeploy after setting them. Never prefix the token with `VITE_`.
Vercel automatically selects the Nitro Vercel deployment preset; for a local
Vercel-targeted build set `NITRO_PRESET=vercel`.

`/api/visitors` calls the official
`https://api.vercel.com/v1/query/web-analytics/visits/count` endpoint with
`since`, `until`, `projectId`, `teamId`, and a production environment filter.
It reads **`data.visitors`**, not `data.pageviews`, and returns `{ "count": number }`.
Successful responses are cached for 60 seconds. Missing configuration, unavailable
analytics, and authorization/plan errors return 503 without exposing upstream
details or credentials. The frontend retains its last good value or hides the line.

The Analytics component is mounted once in the shared root. The quote and visitor
line appear only on the homepage. Refreshes run every minute while visible and on
return to the page.

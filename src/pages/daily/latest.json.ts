// /blog/daily/latest.json: the newest day of the daily AI news as data, for apps
// that show it outside the site (the Skyslip Mac app reads it). Built with the
// site, so it updates whenever a new day is merged, and served from GitHub Pages
// like any other file: no API, no token, no rate limit.
//
// Each item is what List and Cards show (see `entries`), grouped by section with
// the section's colours, so an app can match the site without its own copy of them.
// Add fields freely; bump `version` only for a change that would break a reader.
import type { APIRoute } from "astro"
import { entries, getDays, SECTION_COLOURS } from "../../lib/daily"
import { site, url } from "../../site.js"

export const GET: APIRoute = async () => {
  const [day, older] = await getDays()
  if (!day) return new Response("No days yet", { status: 404 })
  const items = entries(day)
  const absolute = (path: string) => new URL(url(path), site.siteUrl).href
  const body = {
    version: 1,
    date: day.date,
    url: absolute(`daily/${day.date}/`),
    // The day before, so a reader can link back to it on the site ("‹ Sat")
    previous: older ? { date: older.date, url: absolute(`daily/${older.date}/`) } : null,
    sections: day.sections.map(({ heading }) => {
      const [shades, ink] = SECTION_COLOURS[heading]
      return {
        heading,
        shades,
        ink,
        items: items
          .filter(item => item.heading === heading)
          .map(({ kind, title, gist, handle, url, extras }) => ({ kind, title, gist, handle, url, extras })),
      }
    }),
  }
  return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json; charset=utf-8" } })
}

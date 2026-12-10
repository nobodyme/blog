// /daily/latest.json: the last week of the daily AI news as data, for apps
// that show it outside the site (the Skyslip Mac app reads it). Built with the
// site, so it updates whenever a new day is merged, and served from GitHub Pages
// like any other file: no API, no token, no rate limit.
//
// Each item is what List and Cards show (see `entries`), grouped by section with
// the section's colours, so an app can match the site without its own copy of them.
// Add fields freely; bump `version` only for a change that would break a reader.
import type { APIRoute } from "astro"
import { type Day, entries, getDays, SECTION_COLOURS, sectionAccent } from "../../lib/daily"
import { site, url } from "../../site.js"

/** How many days an app can page back through without leaving it. */
const DAYS = 7

const page = (date: string) => new URL(url(`daily/${date}/`), site.siteUrl).href

const asData = (day: Day) => {
  const items = entries(day)
  return {
    date: day.date,
    url: page(day.date),
    sections: day.sections.map(({ heading }) => {
      const [shades, ink] = SECTION_COLOURS[heading]
      return {
        heading,
        shades,
        ink,
        // The colour of the section's small marks (the List's bullet); see sectionAccent
        accent: sectionAccent(heading),
        items: items
          .filter(item => item.heading === heading)
          .map(({ kind, title, gist, handle, url, extras }) => ({ kind, title, gist, handle, url, extras })),
      }
    }),
  }
}

export const GET: APIRoute = async () => {
  const all = await getDays()
  if (all.length === 0) return new Response("No days yet", { status: 404 })
  const before = all[DAYS]
  const body = {
    version: 1,
    // Newest first
    days: all.slice(0, DAYS).map(asData),
    // The day before the oldest one here, so a reader can link on to it on the site
    earlier: before ? { date: before.date, url: page(before.date) } : null,
  }
  return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json; charset=utf-8" } })
}

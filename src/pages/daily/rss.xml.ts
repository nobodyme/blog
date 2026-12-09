// RSS feed at /daily/rss.xml: 1 item per day covering the newest 30 days of
// Daily AI news, kept separate from the blog posts feed at /rss.xml.
import type { APIRoute } from "astro"
import { entries, getDays } from "../../lib/daily"
import { buildDailyRss, DAILY_RSS_DAYS } from "../../lib/daily-rss"
import { site, url } from "../../site.js"

export const GET: APIRoute = async () => {
  const days = (await getDays()).slice(0, DAILY_RSS_DAYS).map(day => ({
    day,
    items: entries(day),
  }))

  const xml = await buildDailyRss(days, {
    siteTitle: site.title,
    dailyUrl: new URL(url("daily/"), site.siteUrl).href,
    feedUrl: new URL(url("daily/rss.xml"), site.siteUrl).href,
    iconUrl: new URL(url("icons/icon-144x144.png"), site.siteUrl).href,
  })

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  })
}

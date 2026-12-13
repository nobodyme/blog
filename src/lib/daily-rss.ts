import { getRssString } from "@astrojs/rss"
import { codeSpans } from "./code-spans.ts"
import type { Day, Entry } from "./daily"
import { prune } from "./text.js"

/** Maximum number of days included in /daily/rss.xml (two weeks). */
export const DAILY_RSS_DAYS = 14

/** Daily publish time in IST (UTC+05:30), matched deterministically from the day's date. */
const DAILY_PUBLISH_TIME_IST = "08:45:00+05:30"

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "short",
})

export type DailyFeedDay = {
  day: Day
  items: Entry[]
}

export type DailyFeedConfig = {
  siteTitle: string
  dailyUrl: string
  feedUrl: string
}

/** Deterministic UTC Date corresponding to ~8:45 AM IST on `YYYY-MM-DD`. */
export function dailyPubDate(date: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`Expected YYYY-MM-DD date, got "${date}"`)
  }
  return new Date(`${date}T${DAILY_PUBLISH_TIME_IST}`)
}

/** Day and month, no year: "12 Dec". */
export function formatDailyDate(date: string): string {
  return DATE_FORMAT.format(new Date(`${date}T12:00:00Z`))
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/** Drop `backticks` for plain-text titles and descriptions. */
export function plainText(text: string): string {
  return codeSpans(text)
    .map(part => part.text)
    .join("")
}

/** Turn `backticks` into <code>, escaping HTML (and line breaks into <br /> for prompts). */
export function renderInlineHtml(
  text: string,
  preserveNewlines = false,
): string {
  const normalized = preserveNewlines ? text.replace(/\r\n?/g, "\n") : text
  return codeSpans(normalized)
    .map(part => {
      const escaped = escapeHtml(part.text)
      const html = preserveNewlines ? escaped.replace(/\n/g, "<br />") : escaped
      return part.code ? `<code>${html}</code>` : html
    })
    .join("")
}

/** "SkySlip: {lead headline} — 12 Dec". The headline's closing full stop is
 *  dropped so the date doesn't follow a "." */
export function dailyItemTitle(day: Day, items: Entry[]): string {
  const lead = items.find(item => item.kind === "story") ?? items[0]
  const date = formatDailyDate(day.date)
  const headline = lead ? plainText(lead.title).trim().replace(/\.$/, "") : ""
  return headline ? `SkySlip: ${headline} — ${date}` : `SkySlip — ${date}`
}

export function dailyItemDescription(items: Entry[]): string {
  const stories = items.filter(item => item.kind === "story")
  const prompts = items.filter(item => item.kind === "prompt")
  const counts = [
    stories.length
      ? `${stories.length} ${stories.length === 1 ? "story" : "stories"}`
      : "",
    prompts.length
      ? `${prompts.length} ${prompts.length === 1 ? "prompt" : "prompts"}`
      : "",
  ]
    .filter(Boolean)
    .join(", ")

  // The lead story's hook, or its headline when it has none (every day has a story).
  const lead = stories[0] ?? items[0]
  const detail = lead ? plainText(lead.gist ?? lead.title) : ""

  const summary = [counts, detail].filter(Boolean).join(" — ")
  return prune(summary, 280)
}

// The site spaces these links apart with CSS; readers drop CSS, so the feed keeps dots.
function renderExtrasHtml(extras: Entry["extras"]): string {
  return extras
    .map(
      extra =>
        ` · <a href="${escapeHtml(extra.url)}">${escapeHtml(extra.label)}</a>`,
    )
    .join("")
}

function renderEntryHtml(item: Entry): string {
  const source = `<small><a href="${escapeHtml(item.url)}">@${escapeHtml(item.handle)}</a>${renderExtrasHtml(item.extras)}</small>`
  if (item.kind === "prompt") {
    // As in the List: the summary reads like a story's headline, then who posted
    // it, then the prompt on its own, one <p> per paragraph and no quote marks.
    const gist = item.gist
      ? `<p><a href="${escapeHtml(item.url)}"><strong>${renderInlineHtml(item.gist)}</strong></a><br />${source}</p>`
      : `<p>${source}</p>`
    const paragraphs = item.title
      .replace(/\r\n?/g, "\n")
      .split(/\n\s*\n/)
      .map(paragraph => `<p>${renderInlineHtml(paragraph.trim(), true)}</p>`)
      .join("")
    return `<li>${gist}<blockquote>${paragraphs}</blockquote></li>`
  }
  const headline = `<a href="${escapeHtml(item.url)}"><strong>${renderInlineHtml(item.title)}</strong></a>`
  const gist = item.gist ? ` ${renderInlineHtml(item.gist)}` : ""
  return `<li><p>${headline}${gist}<br />${source}</p></li>`
}

/**
 * Self-contained semantic HTML for a day's <content:encoded> payload. Readers drop
 * our CSS and size headings themselves, so section names are <h4>: most readers
 * draw that at body size in bold, a label like the site's, where <h2> came out
 * bigger than the stories under it.
 */
export function renderDailyContentHtml(day: Day, items: Entry[]): string {
  return day.sections
    .map(section => {
      const sectionItems = items.filter(
        item => item.heading === section.heading,
      )
      if (sectionItems.length === 0) return ""
      return `<h4>${escapeHtml(section.heading)}</h4><ul>${sectionItems.map(renderEntryHtml).join("")}</ul>`
    })
    .filter(Boolean)
    .join("")
}

export async function buildDailyRss(
  days: DailyFeedDay[],
  config: DailyFeedConfig,
): Promise<string> {
  const channelTitle = `${config.siteTitle} · Daily`
  const channelDescription = "Daily AI news, curated by AI from X each morning."
  return getRssString({
    title: channelTitle,
    description: channelDescription,
    site: config.dailyUrl,
    xmlns: {
      atom: "http://www.w3.org/2005/Atom",
      content: "http://purl.org/rss/1.0/modules/content/",
    },
    customData:
      `<atom:link href="${escapeHtml(config.feedUrl)}" rel="self" type="application/rss+xml" />` +
      `<language>en</language>`,
    items: days.map(({ day, items }) => ({
      title: dailyItemTitle(day, items),
      description: dailyItemDescription(items),
      link: new URL(`${day.date}/`, config.dailyUrl).href,
      pubDate: dailyPubDate(day.date),
      content: renderDailyContentHtml(day, items),
    })),
  })
}

import { getCollection } from "astro:content"
import { DAILY_SECTIONS, PROMPTS_SECTION } from "../content.config"

/** Every day of the daily AI news, newest first. */
export async function getDays() {
  const months = await getCollection("daily")
  const days = months.flatMap(month => {
    if (!/^\d{4}-\d{2}$/.test(month.id)) {
      throw new Error(`content/daily/${month.id}.json: name month files YYYY-MM.json`)
    }
    return month.data.days.map(day => {
      if (!day.date.startsWith(`${month.id}-`)) {
        throw new Error(`content/daily/${month.id}.json has ${day.date}, which belongs in ${day.date.slice(0, 7)}.json`)
      }
      return day
    })
  })
  const seen = new Set<string>()
  for (const { date, sections } of days) {
    if (seen.has(date)) throw new Error(`content/daily: ${date} appears twice`)
    seen.add(date)
    const headings = sections.map(s => s.heading)
    const twice = headings.find((h, i) => headings.indexOf(h) !== i)
    if (twice) throw new Error(`content/daily: ${date} has the "${twice}" section twice`)
    if (!sections.some(s => s.heading !== TRY && s.heading !== PROMPTS_SECTION)) {
      throw new Error(`content/daily: ${date} has no stories, only "${TRY}" or "${PROMPTS_SECTION}"`)
    }
  }
  return days.sort((a, b) => b.date.localeCompare(a.date))
}

export type Day = Awaited<ReturnType<typeof getDays>>[number]
type Section = Day["sections"][number]
export type Heading = (typeof DAILY_SECTIONS)[number]
export type Story = Extract<Section, { heading: Exclude<Heading, typeof PROMPTS_SECTION> }>["items"][number] & {
  heading: Heading
}
export type Prompt = Extract<Section, { heading: typeof PROMPTS_SECTION }>["items"][number]

export const TRY = "Try this today"

/** The day's stories in order, each with its section heading. "Try this today" isn't one. */
export const stories = (day: Day): Story[] =>
  day.sections.flatMap(s =>
    s.heading === PROMPTS_SECTION || s.heading === TRY ? [] : s.items.map(item => ({ ...item, heading: s.heading })),
  )

export const prompts = (day: Day): Prompt[] =>
  day.sections.flatMap(s => (s.heading === PROMPTS_SECTION ? s.items : []))

/** Each section's band colour and the text colour that reads on it (from the World of AI design). */
const SECTION_COLOURS: Record<Heading, [string, string]> = {
  "Top story": ["#2C47D8", "#FFFFFF"],
  Builders: ["#F06A24", "#1E0D03"],
  "Model launches": ["#5D2E86", "#FFFFFF"],
  "Product launches": ["#F3C53A", "#231A00"],
  Business: ["#34475E", "#FFFFFF"],
  "Try this today": ["#5A5F6B", "#FFFFFF"],
  "Prompts of the day": ["#5A5F6B", "#FFFFFF"],
}

/** Inline style setting a section's colours as --c (band) and --ci (text on the band). */
export const sectionStyle = (heading: Heading) => {
  const [c, ci] = SECTION_COLOURS[heading]
  return `--c:${c};--ci:${ci}`
}

// Dates are calendar days, so format them at noon UTC: the same day everywhere.
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(new Date(`${date}T12:00:00Z`))
export const weekday = (date: string) => format(date, { weekday: "long" })
export const fullDate = (date: string) => format(date, { day: "numeric", month: "long", year: "numeric" })
export const shortDate = (date: string) => format(date, { weekday: "short", day: "numeric", month: "short" })

export const readMinutes = (day: Day) => {
  const text = day.sections
    .flatMap(s =>
      s.heading === PROMPTS_SECTION
        ? s.items.flatMap(p => [p.setup, p.prompt, p.why])
        : s.items.flatMap(item => [item.headline, item.hook, item.body]),
    )
    .join(" ")
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 220))
}

/** Splits text on `backticks`, the one formatting daily text allows (see content/daily/AGENTS.md). */
export const codeSpans = (text: string) =>
  text.split(/`([^`]+)`/).map((part, i) => ({ code: i % 2 === 1, text: part }))

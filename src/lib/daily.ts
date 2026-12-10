import { getCollection } from "astro:content"
import { DAILY_SECTIONS, PROMPTS_SECTION, X_POST } from "../content.config"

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
    if (!sections.some(s => s.heading !== PROMPTS_SECTION)) {
      throw new Error(`content/daily: ${date} has no stories, only "${PROMPTS_SECTION}"`)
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

/** The day's stories in order, each with its section heading (prompts aren't stories). */
export const stories = (day: Day): Story[] =>
  day.sections.flatMap(s => (s.heading === PROMPTS_SECTION ? [] : s.items.map(item => ({ ...item, heading: s.heading }))))

/** What List and Cards show for one item: the post it opens, who posted it, its
 *  title and one-line gist, and any other links. Same shape for stories and prompts. */
export type Entry = {
  heading: Heading
  kind: "story" | "prompt"
  url: string
  handle: string
  title: string
  gist?: string
  extras: { label: string; url: string }[]
}

/** The day's items in order, each as an Entry. The item's first x.com post is what
 *  it opens (the schema requires one); its other links follow the @handle, except
 *  extra links to that same post. */
export const entries = (day: Day): Entry[] =>
  day.sections.flatMap(s =>
    s.items.map((item: Story | Prompt) => {
      const post = item.links.find(l => X_POST.test(l.url))!
      const [, handle, id] = post.url.match(X_POST)!
      const extras = item.links.filter(l => l !== post && l.url.match(X_POST)?.[2] !== id)
      return "headline" in item
        ? { heading: s.heading, kind: "story" as const, url: post.url, handle, title: item.headline, gist: item.hook, extras }
        : { heading: s.heading, kind: "prompt" as const, url: post.url, handle, title: item.prompt, gist: item.why, extras }
    }),
  )

/**
 * Each section's colour as four shades (base, lighter, deeper, then palest or
 * deepest), and the text colour that reads on all of them at 4.5:1 or more.
 * The base is from the World of AI design; Cards cycles a long section through
 * the shades. Builders has no deeper shade, as dark text on deeper orange is
 * hard to read: its third poster takes the base again.
 */
export const SECTION_COLOURS: Record<Heading, [[string, string, string, string], string]> = {
  "Top story": [["#2C47D8", "#4C63DE", "#2339AD", "#1B2C86"], "#FFFFFF"],
  Builders: [["#F06A24", "#F59A5C", "#F06A24", "#FBBF8A"], "#1E0D03"],
  "Model launches": [["#5D2E86", "#754D98", "#4A256B", "#3A1D53"], "#FFFFFF"],
  "Product launches": [["#F3C53A", "#F7D675", "#DBB134", "#F9E29D"], "#231A00"],
  Business: [["#34475E", "#526376", "#2A394B", "#202C3A"], "#FFFFFF"],
  "Prompts of the day": [["#102625", "#102726", "#0E2020", "#0D1C1C"], "#FFFFFF"],
}

/**
 * A section's colour where it is a small mark on the page rather than a poster: the
 * List's bullet, the swatches on the SkySlip page. It is the base shade, except for
 * Prompts: its posters are night teal (teal mixed 30% into near-black), which is
 * lost as a 6px dot on a dark page, so its marks use the teal itself.
 */
const SECTION_ACCENTS: Partial<Record<Heading, string>> = {
  "Prompts of the day": "#0F766E",
}
export const sectionAccent = (heading: Heading) => SECTION_ACCENTS[heading] ?? SECTION_COLOURS[heading][0][0]

/**
 * Inline style setting a section's shades as --c (base) and --c2 to --c4, --ci (text on them)
 * and --ca (its accent, for bullets and swatches).
 * Posters with dark text (orange, yellow) also set --poster-fm and --text-fade: in dark mode
 * they stay bright rather than darkening, and their gist and source line are solid, not
 * faded, as darkening or fading would take dark text on them below 4.5:1.
 */
export const sectionStyle = (heading: Heading) => {
  const [[c, c2, c3, c4], ci] = SECTION_COLOURS[heading]
  const darkText = ci !== "#FFFFFF" ? ";--poster-fm:100%;--text-fade:1" : ""
  return `--c:${c};--c2:${c2};--c3:${c3};--c4:${c4};--ci:${ci};--ca:${sectionAccent(heading)}${darkText}`
}

// Dates are calendar days, so format them at noon UTC: the same day everywhere.
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(new Date(`${date}T12:00:00Z`))
export const weekday = (date: string) => format(date, { weekday: "long" })
export const weekdayShort = (date: string) => format(date, { weekday: "short" })
export const shortDate = (date: string) => format(date, { weekday: "short", day: "numeric", month: "short" })
export const dayMonth = (date: string) => format(date, { day: "numeric", month: "long" })

export { codeSpans } from "./code-spans"

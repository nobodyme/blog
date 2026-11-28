import { defineCollection } from "astro:content"
import { file, glob } from "astro/loaders"
import { z } from "astro/zod"

// Every markdown file under content/blog is a post, with the URL Gatsby's
// createFilePath gave it: <slug>/index.md and <slug>.md both become /blog/<slug>/,
// and nested folders keep their path. Drafts and TIL notes in content/draft and
// content/TIL stay unpublished, as before.
// Gatsby read dates as UTC. A date-time without a timezone ("2026-11-01T02:00")
// would otherwise be read in the build machine's local time, and could show a
// different day locally than on CI.
const postDate = z.preprocess(
  value =>
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(value.trim())
      ? `${value.trim().replace(" ", "T")}Z`
      : value,
  z.coerce.date(),
)

const blog = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./content/blog",
    generateId: ({ entry }) =>
      entry.replace(/\.md$/, "").replace(/(^|\/)index$/, ""),
  }),
  schema: z.object({
    title: z.string(),
    date: postDate,
    description: z.string().optional(),
  }),
})

const likedPosts = defineCollection({
  loader: file("./content/liked-posts/likedPosts.json", {
    // The JSON entries have no id field, so use their position in the file.
    parser: text =>
      JSON.parse(text).map((post: object, i: number) => ({
        id: String(i),
        ...post,
      })),
  }),
  schema: z.object({
    date: postDate,
    title: z.string(),
    link: z
      .string()
      .regex(/^https?:\/\//, "Liked post links must be http(s) URLs"),
    reaction: z.string(),
    tags: z.array(z.string()).optional(),
  }),
})

// The daily AI news: one JSON file per month (content/daily/2026-11.json), each
// holding that month's days. content/daily/AGENTS.md is the contract for whoever
// writes them; src/lib/daily.ts checks what a schema can't (dates match the file,
// no day twice, no section twice).
//
// A day is a list of sections, each a heading from DAILY_SECTIONS and its items.
// "Prompts of the day" holds prompts; every other section holds stories. The page
// shows each item as its embedded X post(s), so every item needs one.
export const STORY_SECTIONS = [
  "Top story",
  "Builders",
  "Model launches",
  "Product launches",
  "Business",
] as const
export const PROMPTS_SECTION = "Prompts of the day"
export const DAILY_SECTIONS = [...STORY_SECTIONS, PROMPTS_SECTION] as const

/** An X post URL; the first group is the handle, the second the post's id. */
export const X_POST =
  /^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/status\/(\d+)/

const link = z.object({
  label: z.string().min(1),
  url: z.string().regex(/^https:\/\//, "Daily links must be https URLs"),
})

const links = z
  .array(link)
  .refine(
    ls => ls.some(l => X_POST.test(l.url)),
    "Each item needs at least one x.com post link (https://x.com/<user>/status/<id>): the page embeds it",
  )

// Strict, so a field from the old format (tag, subitems) fails the build instead of vanishing
const story = z.strictObject({
  headline: z.string().min(1),
  hook: z.string().optional(),
  body: z.string().default(""),
  links,
})

const prompt = z.strictObject({
  author: z.string().min(1),
  name: z.string().optional(),
  credit: z.string().optional(),
  likes: z.number().int().nonnegative().optional(),
  setup: z.string().optional(),
  prompt: z.string().min(1),
  why: z.string().optional(),
  links,
})

const section = z.discriminatedUnion("heading", [
  z.strictObject({
    heading: z.enum(STORY_SECTIONS),
    items: z.array(story).min(1),
  }),
  z.strictObject({
    heading: z.literal(PROMPTS_SECTION),
    items: z.array(prompt).min(1),
  }),
])

const dailyDay = z.strictObject({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD"),
  source: z.string().optional(),
  sections: z.array(section).min(1),
})

const daily = defineCollection({
  loader: glob({ pattern: "*.json", base: "./content/daily" }),
  schema: z.object({ days: z.array(dailyDay).min(1) }),
})

export const collections = { blog, likedPosts, daily }

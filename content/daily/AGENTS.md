# Daily AI news: how to add a day

This folder holds the daily AI news shown at `/daily/` on the blog. Each day becomes its own page (`/daily/2026-11-27/`), and `/daily/` always shows the newest one. `CLAUDE.md` is a symlink to this file, so every agent reads the same rules.

## Where a day goes

- One JSON file per month, named `YYYY-MM.json` (for example `2026-11.json`).
- The file is an object with a `days` array: `{ "days": [ { ...day... }, { ...day... } ] }`.
- To add a day, append it to the end of `days` in that month's file. On the first day of a new month, create the new file with `days` holding just that day.
- Change only the day you were asked to add or fix. Never edit, reorder or delete other days.
- One entry per date. A date must sit in its own month's file: `2026-11-27` goes in `2026-11.json`.
- `date` is the day the news is published for, as `YYYY-MM-DD`.

## A day

A day is a list of `sections`, each a `heading` and its `items`, in the order they appear on the page.

**Every item shows the same four things**, in List and in Cards: its section, the `headline` (what happened or shipped), the `hook` as a one-line gist, and who posted it (the @handle from its x.com link). The whole item is a link to that post. The `body` isn't shown on the site; keep it as internal notes. Write for public blog readers—not a private chat digest—and put the real takeaway in `headline` and `hook` (or `why` for prompts) so nothing important is stranded in `body`.

```json
{
  "date": "2026-11-28",
  "source": "Curated from X",
  "sections": [
    {
      "heading": "Top story",
      "items": [
        {
          "headline": "Riley Brown open-sourced v2, a \"GitHub for agentic video editing\".",
          "hook": "Free CLI on GitHub, and free hosting at v2.video.",
          "body": "It saves every version of a video with the prompts, files and comments behind it. 1.3k likes, 2.0k bookmarks.",
          "links": [
            { "label": "Riley Brown's post", "url": "https://x.com/rileybrown/status/2126431351914233943" },
            { "label": "v2.video", "url": "https://v2.video" }
          ]
        }
      ]
    },
    {
      "heading": "Builders",
      "items": [
        {
          "headline": "Emil Kowalski previewed `/interaction-details`, a new skill for interface polish.",
          "body": "Short demo video; haven't watched in full. 1.1k likes, 799 bookmarks.",
          "links": [{ "label": "Emil Kowalski's post", "url": "https://x.com/emilkowalski/status/2126363152254443942" }]
        }
      ]
    },
    {
      "heading": "Prompts of the day",
      "items": [
        {
          "author": "Mar de Haym",
          "likes": 402,
          "prompt": "Which mid-market companies get more valuable as AI gets cheaper?",
          "why": "A sharp way to spot businesses that gain leverage as AI costs fall.",
          "links": [{ "label": "Mar de Haym's post", "url": "https://x.com/mardehaym/status/2126319136196469097" }]
        }
      ]
    }
  ]
}
```

Check the most recent day in the latest `YYYY-MM.json` file for a full real example.

### Sections

Use these headings, in this order, and leave out any section with nothing in it. Each heading at most once per day. Any other heading fails the build.

| Heading | What goes in it |
|---|---|
| `Top story` | The one story that matters most today. |
| `Builders` | What people built or shared: projects, skills, techniques. |
| `Model launches` | New models, or rumours about them (say which). |
| `Product launches` | New releases and features of tools and apps. |
| `Business` | Product opportunities, market gaps, incumbent disruption, and AI-native engineering playbooks (not funding rounds or IPOs). |
| `Prompts of the day` | Prompts worth copying, only from respected builders. Leave the section out on days with none. |

A day needs at least one story outside `Prompts of the day`.

Every item, stories and prompts alike, needs at least one x.com post link (`https://x.com/<user>/status/<id>`), or the build fails: the first one is the post the item opens, and its @handle is shown. Any other links (another post, a repo, a product page) appear as small links after the handle, labelled with their `label`.

### Fields

On the day object: `date` (`YYYY-MM-DD`, required), `source` (optional—not shown on the page, which carries its own AI-curation note; omit or use `"Curated from X"`), and `sections` (required).

A story (every section except `Prompts of the day`):

| Field | Required | What it is |
|---|---|---|
| `headline` | yes | One complete, standalone sentence saying what happened or shipped. The item's title; the first story's headline is also the page's description in search and link previews. Never a vague teaser (`"X on Y"`) or fragment. |
| `hook` | no | One short line adding the payoff, method or catch that would otherwise be hidden in `body`. In List view it runs inline right after `headline`, so keep it short and never repeat or rephrase `headline`. Leave it out only when `headline` carries the full takeaway. |
| `body` | no | A few sentences of detail, context and like/bookmark counts, kept as internal notes. Not shown on the site. |
| `links` | yes | Sources, each `{ "label", "url" }`. The first x.com post is what the item opens; extra links show after the `@handle` as standalone links (`Label ↗`), so use clean capitalised labels like `"The write-up"`, `"GitHub repo"`, or `"Simon's post"`—not `"link"` or lowercase fragments meant to follow `"Read more at"`. |

A prompt (in `Prompts of the day`): `author`, `prompt` and `links` (with the x.com post the prompt came from) are required; optionally `name`, `credit`, `likes` (a number), `setup` (when to use it) and `why`. The `prompt` is shown in quotes as the title and `why` as the gist; the other fields are kept as notes. Write `why` as one plain-English sentence on what the prompt is good for—never just a bookmark count or meta-commentary like `"presented as prompt of the day"`.

Only these fields are allowed. Anything else, such as the old `tag` or `subitems`, fails the build: split a group of small stories into separate items instead.

### Writing rules

- Plain text only. No Markdown or HTML: `*bold*` and `<b>` show up literally. The one exception is backticks for code: `` `presentation=auto` `` renders as code.
- Use British English (`rumour`, `optimise`, `summarised`, `labelled`).
- Write for public blog readers, not a private chat digest: never write `"Your X feed"`, `"The digest noted..."`, or personal timezones like `IST`.
- Every item must stand on its own (Cards view shows one item per screen): never open a headline with `"In a second post..."` or `"In a follow-up..."`.
- Use people's normal spaced names consistently in headlines (e.g. `Matt Workman`, `Kun Chen`, `Poteto`), not raw `@handles`, spaceless usernames (`mattworkman`, `AmirMušić`), or parenthetical handles (`Name (handle):`)—the page already shows `@handle` next to every item.
- Keep like and bookmark counts in `body` notes (or `likes` on prompts), never in `headline`, `hook` or `why`.
- Every `url` must start with `https://`.
- Say what's a rumour, self-reported, or unconfirmed—and put short caveats like `(rumour)` or `(unverified)` in `headline` or `hook` so readers actually see them, not only in `body`.

## Check before committing

- The file must be valid JSON: `node -e "JSON.parse(require('fs').readFileSync('content/daily/2026-11.json'))"`.
- If you can, run `npm run build`. It checks every day against the schema in `src/content.config.ts` and fails with the field and the problem if something's wrong.
- Commit message: `Daily: 2026-11-27`.

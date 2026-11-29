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

**Every item shows the same four things**, in List and in Cards: its section, the `headline` (what the post is about), the `hook` as a one-line gist, and who posted it (the @handle from its x.com link). The whole item is a link to that post. The `body` isn't shown; keep it as notes. So write a headline that says what happened in one sentence, and a hook only when one line adds why it matters.

```json
{
  "date": "2026-11-28",
  "source": "Your X feed and wider X news",
  "sections": [
    {
      "heading": "Top story",
      "items": [
        {
          "headline": "Riley Brown open-sourced v2, a \"GitHub for agentic video editing\".",
          "hook": "Free CLI on GitHub, and free hosting at v2.video.",
          "body": "It saves every version of a video with the prompts, files and comments behind it. ...",
          "links": [{ "label": "Riley Brown's post", "url": "https://x.com/rileybrown/status/2126431351914233943" }]
        }
      ]
    },
    {
      "heading": "Builders",
      "items": [
        {
          "headline": "Emil Kowalski posted `/interaction-details`.",
          "body": "It's a video that looks like a new skill or command for interface polish. ...",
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
          "why": "He says Claude's answer was \"mostly spot on\". 744 bookmarks.",
          "links": [{ "label": "Mar de Haym's post", "url": "https://x.com/mardehaym/status/2126319136196469097" }]
        }
      ]
    }
  ]
}
```

`2026-11.json` has two complete real days to copy from.

### Sections

Use these headings, in this order, and leave out any section with nothing in it. Each heading at most once per day. Any other heading fails the build.

| Heading | What goes in it |
|---|---|
| `Top story` | The one story that matters most today. |
| `Builders` | What people built or shared: projects, skills, techniques. |
| `Model launches` | New models, or rumours about them (say which). |
| `Product launches` | New releases and features of tools and apps. |
| `Business` | Companies, funding, the industry. |
| `Prompts of the day` | Prompts worth copying, only from respected builders. Leave the section out on days with none. |

A day needs at least one story outside `Prompts of the day`.

Every item, stories and prompts alike, needs at least one x.com post link (`https://x.com/<user>/status/<id>`), or the build fails: the first one is the post the item opens, and its @handle is shown. Any other links (another post, a repo, a product page) appear as small links after the handle, labelled with their `label`.

### Fields

A story (every section except `Prompts of the day`):

| Field | Required | What it is |
|---|---|---|
| `headline` | yes | One sentence saying what happened. The item's title; the first story's headline is also the page's description in search and link previews. |
| `hook` | no | One short line on why it matters, shown as the gist (in the list it runs on after the headline, in full, so keep it short). Leave it out when the headline says enough. |
| `body` | no | A few sentences of detail, kept as notes. Not shown. |
| `links` | yes | Sources, each `{ "label", "url" }`. The first x.com post is the one the item opens; the rest show after the @handle, so write labels like "Simon's post", not "link". |

A prompt (in `Prompts of the day`): `author`, `prompt` and `links` (with the x.com post the prompt came from) are required; optionally `name`, `credit`, `likes` (a number), `setup` (when to use it) and `why`. The `prompt` is shown in quotes as the title and `why` as the gist; the other fields are kept as notes.

Only these fields are allowed. Anything else, such as the old `tag` or `subitems`, fails the build: split a group of small stories into separate items instead.

### Writing rules

- Plain text only. No Markdown or HTML: `*bold*` and `<b>` show up literally. The one exception is backticks for code: `` `presentation=auto` `` renders as code.
- Every `url` must start with `https://`.
- Say what's a rumour or unconfirmed, and say when you haven't checked something yourself.
- Keep like and bookmark counts in the text when they show why something matters (“2.5k likes, about 9.1k bookmarks”).

## Check before committing

- The file must be valid JSON: `node -e "JSON.parse(require('fs').readFileSync('content/daily/2026-11.json'))"`.
- If you can, run `npm run build`. It checks every day against the schema in `src/content.config.ts` and fails with the field and the problem if something's wrong.
- Commit message: `Daily: 2026-11-27`.

import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import {
  buildDailyRss,
  DAILY_RSS_DAYS,
  dailyItemDescription,
  dailyItemTitle,
  dailyPubDate,
  formatDailyDate,
  renderDailyContentHtml,
  renderInlineHtml,
} from "../src/lib/daily-rss.ts"

const sampleConfig = {
  siteTitle: "The Curious Engineer",
  dailyUrl: "https://thecuriousengineer.dev/daily/",
  feedUrl: "https://thecuriousengineer.dev/daily/rss.xml",
  iconUrl: "https://thecuriousengineer.dev/icons/icon-144x144.png",
}

const sampleDay = {
  date: "2026-12-09",
  sections: [
    {
      heading: "Top story" as const,
      items: [
        {
          headline: "Tool `/audit` & check > thresholds ]]> safely.",
          hook: "Costs drop by 50% with `harness-audit` enabled.",
          body: "Internal notes that must stay hidden.",
          links: [
            { label: "Alice's post", url: "https://x.com/alice/status/123" },
            {
              label: "GitHub repo",
              url: "https://github.com/example/repo?a=1&b=2",
            },
          ],
        },
      ],
    },
    {
      heading: "Prompts of the day" as const,
      items: [
        {
          author: "Bob",
          prompt: "Line one with `cmd`\n\nLine two <tag> & ]]> end",
          why: "Keeps agents concise.",
          links: [{ label: "Bob's post", url: "https://x.com/bob/status/456" }],
        },
      ],
    },
  ],
}

const sampleEntries = [
  {
    heading: "Top story" as const,
    kind: "story" as const,
    url: "https://x.com/alice/status/123",
    handle: "alice",
    title: sampleDay.sections[0].items[0].headline,
    gist: sampleDay.sections[0].items[0].hook,
    extras: [
      { label: "GitHub repo", url: "https://github.com/example/repo?a=1&b=2" },
    ],
  },
  {
    heading: "Prompts of the day" as const,
    kind: "prompt" as const,
    url: "https://x.com/bob/status/456",
    handle: "bob",
    title: sampleDay.sections[1].items[0].prompt,
    gist: sampleDay.sections[1].items[0].why,
    extras: [],
  },
]

test("dailyPubDate maps YYYY-MM-DD deterministically to 8:45 AM IST (03:15 UTC)", () => {
  const dt = dailyPubDate("2026-12-09")
  assert.equal(dt.toISOString(), "2026-12-09T03:15:00.000Z")
  assert.equal(dt.toUTCString(), "Wed, 09 Dec 2026 03:15:00 GMT")
  assert.throws(() => dailyPubDate("2026/12/09"))
})

test("formatDailyDate formats dates in UTC", () => {
  assert.equal(formatDailyDate("2026-12-09"), "9 Dec 2026")
  assert.equal(formatDailyDate("2026-11-19"), "19 Nov 2026")
})

test("renderInlineHtml converts inline backticks to <code> and escapes HTML", () => {
  assert.equal(
    renderInlineHtml("Run `/audit` when A < B & C > D \"ok\" 'hi' ]]>"),
    "Run <code>/audit</code> when A &lt; B &amp; C &gt; D &quot;ok&quot; &#39;hi&#39; ]]&gt;",
  )
  assert.equal(
    renderInlineHtml("Unmatched `backtick & more"),
    "Unmatched `backtick &amp; more",
  )
  assert.equal(renderInlineHtml("Line 1\nLine 2", true), "Line 1<br />Line 2")
})

test("dailyItemTitle and dailyItemDescription strip backticks and never leak internal body notes", () => {
  const title = dailyItemTitle(sampleDay, sampleEntries)
  assert.equal(
    title,
    "Daily AI — 9 Dec 2026: Tool /audit & check > thresholds ]]> safely.",
  )

  const desc = dailyItemDescription(sampleDay, sampleEntries)
  assert.equal(
    desc,
    "1 story, 1 prompt — Costs drop by 50% with harness-audit enabled.",
  )
  assert.ok(!desc.includes("Internal notes"))
})

test("renderDailyContentHtml produces self-contained semantic HTML without external CSS or body notes", () => {
  const html = renderDailyContentHtml(sampleDay, sampleEntries)
  assert.match(html, /<h2>Top story<\/h2><ul><li>/)
  assert.match(html, /<h2>Prompts of the day<\/h2><ul><li>/)
  assert.ok(html.includes("<code>/audit</code>"))
  assert.ok(html.includes("<code>harness-audit</code>"))
  assert.ok(
    html.includes('<a href="https://x.com/alice/status/123">@alice</a>'),
  )
  assert.ok(
    html.includes(
      '<a href="https://github.com/example/repo?a=1&amp;b=2">GitHub repo</a>',
    ),
  )
  assert.ok(
    html.includes(
      "<blockquote><p>“Line one with <code>cmd</code><br /><br />Line two &lt;tag&gt; &amp; ]]&gt; end”</p></blockquote>",
    ),
  )
  assert.ok(!html.includes("Internal notes"))
  assert.ok(!html.includes("class="))
})

test("dailyItemTitle and dailyItemDescription handle missing hook and non-Top-story lead", () => {
  const noHookDay = {
    date: "2026-11-23",
    sections: [
      {
        heading: "Builders" as const,
        items: [
          {
            headline: "Lead builder story.",
            body: "",
            links: [{ label: "Post", url: "https://x.com/dev/status/1" }],
          },
          {
            headline: "Second builder story.",
            body: "",
            links: [{ label: "Post", url: "https://x.com/dev/status/2" }],
          },
        ],
      },
    ],
  }
  const noHookEntries = [
    {
      heading: "Builders" as const,
      kind: "story" as const,
      url: "https://x.com/dev/status/1",
      handle: "dev",
      title: "Lead builder story.",
      gist: undefined,
      extras: [],
    },
    {
      heading: "Builders" as const,
      kind: "story" as const,
      url: "https://x.com/dev/status/2",
      handle: "dev",
      title: "Second builder story.",
      gist: undefined,
      extras: [],
    },
  ]

  assert.equal(
    dailyItemTitle(noHookDay, noHookEntries),
    "Daily AI — 23 Nov 2026: Lead builder story.",
  )
  assert.equal(
    dailyItemDescription(noHookDay, noHookEntries),
    "2 stories — Second builder story.",
  )
})

test("buildDailyRss generates valid deterministic RSS 2.0 XML", async () => {
  const xml1 = await buildDailyRss(
    [{ day: sampleDay, items: sampleEntries }],
    sampleConfig,
  )
  const xml2 = await buildDailyRss(
    [{ day: sampleDay, items: sampleEntries }],
    sampleConfig,
  )

  assert.equal(xml1, xml2)
  assert.ok(xml1.includes('xmlns:atom="http://www.w3.org/2005/Atom"'))
  assert.ok(
    xml1.includes('xmlns:content="http://purl.org/rss/1.0/modules/content/"'),
  )
  assert.ok(
    xml1.includes(
      '<atom:link href="https://thecuriousengineer.dev/daily/rss.xml" rel="self" type="application/rss+xml"/>',
    ),
  )
  assert.ok(
    xml1.includes(
      "<link>https://thecuriousengineer.dev/daily/2026-12-09/</link>",
    ),
  )
  assert.ok(
    xml1.includes(
      '<guid isPermaLink="true">https://thecuriousengineer.dev/daily/2026-12-09/</guid>',
    ),
  )
  assert.ok(xml1.includes("<pubDate>Wed, 09 Dec 2026 03:15:00 GMT</pubDate>"))
  assert.ok(!xml1.includes("]]>"))

  const emptyXml = await buildDailyRss([], sampleConfig)
  assert.ok(emptyXml.includes('xmlns:atom="http://www.w3.org/2005/Atom"'))
  assert.ok(
    emptyXml.includes(
      'xmlns:content="http://purl.org/rss/1.0/modules/content/"',
    ),
  )
})

test(
  "built dist/daily/rss.xml and Daily HTML pages match expectations",
  { skip: !fs.existsSync("dist/daily/rss.xml") },
  () => {
    const xmlPath = path.resolve("dist/daily/rss.xml")
    const xml = fs.readFileSync(xmlPath, "utf8")

    // Validate well-formed XML via xmllint when installed
    try {
      execFileSync("xmllint", ["--noout", xmlPath])
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err
    }

    const dailyFiles = fs
      .readdirSync("content/daily")
      .filter(f => /^\d{4}-\d{2}\.json$/.test(f))
    const totalDays = dailyFiles.reduce(
      (sum, f) =>
        sum +
        JSON.parse(fs.readFileSync(path.join("content/daily", f), "utf8")).days
          .length,
      0,
    )
    const expectedItems = Math.min(totalDays, DAILY_RSS_DAYS)
    const itemMatches = xml.match(/<item>/g) ?? []
    assert.equal(itemMatches.length, expectedItems)

    assert.ok(xml.includes('xmlns:atom="http://www.w3.org/2005/Atom"'))
    assert.ok(
      xml.includes('xmlns:content="http://purl.org/rss/1.0/modules/content/"'),
    )
    assert.ok(
      xml.includes(
        '<atom:link href="https://thecuriousengineer.dev/daily/rss.xml" rel="self" type="application/rss+xml"/>',
      ),
    )
    assert.ok(!xml.includes("]]>"))

    const guids = [
      ...xml.matchAll(
        /<guid isPermaLink="true">(https:\/\/thecuriousengineer\.dev\/daily\/\d{4}-\d{2}-\d{2}\/)<\/guid>/g,
      ),
    ]
    assert.equal(guids.length, expectedItems)
    assert.equal(new Set(guids.map(m => m[1])).size, expectedItems)

    const pubDates = [...xml.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)]
    assert.equal(pubDates.length, expectedItems)
    for (const [, dateStr] of pubDates) {
      assert.match(dateStr, /03:15:00 GMT$/)
    }

    const dailyIndexHtml = fs.readFileSync("dist/daily/index.html", "utf8")
    assert.ok(
      dailyIndexHtml.includes(
        '<link rel="alternate" type="application/rss+xml" title="The Curious Engineer · Daily" href="/daily/rss.xml">',
      ),
    )
    assert.ok(dailyIndexHtml.includes('href="/daily/rss.xml"'))
    assert.ok(!dailyIndexHtml.includes('href="/rss.xml"'))

    const dailyDayHtml = fs.readFileSync(
      "dist/daily/2026-12-09/index.html",
      "utf8",
    )
    assert.ok(
      dailyDayHtml.includes(
        '<link rel="alternate" type="application/rss+xml" title="The Curious Engineer · Daily" href="/daily/rss.xml">',
      ),
    )
    assert.ok(dailyDayHtml.includes('href="/daily/rss.xml"'))

    const blogHomeHtml = fs.readFileSync("dist/index.html", "utf8")
    assert.ok(
      blogHomeHtml.includes(
        '<link rel="alternate" type="application/rss+xml" title="The Curious Engineer · Blog" href="/rss.xml">',
      ),
    )
    assert.ok(!blogHomeHtml.includes("/daily/rss.xml"))
  },
)

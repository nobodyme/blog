// Highlights fenced code blocks with Prism at build time (zero client JS for
// syntax highlighting). Language blocks get a clean header + scrollable body:
//   <div class="code-block" data-language="x">
//     <div class="code-block-header"><span class="code-block-lang">x</span></div>
//     <div class="code-block-body"><pre class="language-x"><code class="language-x">…</code></pre></div>
//   </div>
// Plain `text` fences (outputs, notes, prompts) omit the header so they read
// distinctly from source code and wrap cleanly. The Copy button is attached on
// blog post pages by [...slug].astro so RSS feeds stay clean.
import Prism from "prismjs"
import loadLanguages from "prismjs/components/index.js"
import { visit } from "unist-util-visit"

loadLanguages.silent = true

const HTML_ESCAPES = {
  "&": "&amp;",
  ">": "&gt;",
  "<": "&lt;",
  '"': "&quot;",
  "'": "&#39;",
}
const escapeHtml = code => code.replace(/[&><"']/g, c => HTML_ESCAPES[c])

function highlight(language, code) {
  if (!Prism.languages[language]) {
    try {
      loadLanguages([language])
    } catch {
      // ignore, handled below
    }
  }
  const grammar = Prism.languages[language]
  if (!grammar) return escapeHtml(code)
  return Prism.highlight(code, grammar, language)
}

export default function remarkPrism() {
  return tree => {
    visit(tree, "code", node => {
      // Language names are used in attributes, so accept only plausible ones
      // (c++, c#, objective-c, ...) and treat anything else as plain text.
      const requested = node.lang ? node.lang.toLowerCase() : "text"
      const lang = /^[\w#+.-]+$/.test(requested) ? requested : "text"
      const cls = `language-${lang}`
      node.type = "html"
      if (lang === "text") {
        node.value =
          `<div class="code-block code-block-text" data-language="text">` +
          `<pre class="language-text"><code class="language-text">${escapeHtml(node.value)}</code></pre>` +
          `</div>`
      } else {
        node.value =
          `<div class="code-block" data-language="${lang}">` +
          `<div class="code-block-header"><span class="code-block-lang">${lang}</span></div>` +
          `<div class="code-block-body"><pre class="${cls}"><code class="${cls}">${highlight(lang, node.value)}</code></pre></div>` +
          `</div>`
      }
    })
    visit(tree, "inlineCode", node => {
      node.type = "html"
      node.value = `<code>${escapeHtml(node.value)}</code>`
    })
  }
}

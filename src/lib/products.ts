import { url } from "../site.js"

/** SkySlip, the Mac app that shows each morning's AI news in the notch. */
export const skyslip = {
  name: "SkySlip",
  href: url("products/skyslip/"),
  /** The Terminal install, the one way the pages offer to get SkySlip. It puts
   *  the latest release in Applications and opens it, without the "Open Anyway"
   *  step macOS asks for when an app Apple hasn't notarized is downloaded in a
   *  browser. */
  install: "curl -fsSL https://github.com/thatnaveenguy/skyslip/releases/latest/download/install.sh | sh",
  requires: "macOS 14 or later",
  /** SkySlip is open source: its code, issues and releases live here. */
  source: "https://github.com/thatnaveenguy/skyslip",
  /** The same news for feed readers, built by the app's repo. */
  rss: "https://skyslip.thecuriousengineer.dev/rss.xml",
  /** The one line on SkySlip's card on the Products page. */
  pitch: "Keeping up with AI shouldn't be a full-time job.",
  /** What search engines and link previews show for SkySlip's own page. */
  description: "SkySlip is a small Mac app that drops each morning's AI news from the top of your screen.",
  /** What a day of news has in it, in the app's order, each with its colour in the app. */
  sections: [
    { label: "Top story", colour: "#2C47D8" },
    { label: "Builders", colour: "#F06A24" },
    { label: "Model launches", colour: "#5D2E86" },
    { label: "Product launches", colour: "#F3C53A" },
    { label: "Business", colour: "#34475E" },
    { label: "Prompts", colour: "#0F766E" },
  ],
  /** The saved day NotchDemo draws: 16 December 2026, which had 11 items, with
   *  prompts among them and a story in every other section. */
  demo: {
    weekday: "Wed",
    count: 11,
    story: {
      title: "Addy Osmani published a ten-step method for building whole apps with Claude Code, using a Christmas snowboarding game as the worked example.",
      gist: "The core idea: build the app so Claude can play it, with seeded randomness, a steppable clock and an autopilot, so it ran 36 test runs in 10 seconds.",
      handle: "addyosmani",
      extras: ["Evals explainer"],
    },
  },
}

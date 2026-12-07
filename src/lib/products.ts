import { url } from "../site.js"

/** SkySlip, the Mac app that brings Daily to the notch. */
export const skyslip = {
  name: "SkySlip",
  href: url("products/skyslip/"),
  /** The Terminal install, the one way the pages offer to get SkySlip. It puts
   *  the latest release in Applications and opens it, without the "Open Anyway"
   *  step macOS asks for when an app Apple hasn't notarized is downloaded in a
   *  browser. Unset until the first public release: the pages then say the Mac
   *  app is coming soon instead. At launch, set it to
   *  curl -fsSL https://github.com/nobodyme/skyslip/releases/latest/download/install.sh | sh */
  install: undefined as string | undefined,
  requires: "macOS 14 or later",
  /** The one line on SkySlip's card on the Products page. */
  pitch: "Keeping up with AI shouldn't be a full-time job.",
  /** What search engines and link previews show for SkySlip's own page. */
  description: "SkySlip is a small Mac app that drops each morning's AI news, curated by AI, from the top of your screen.",
}

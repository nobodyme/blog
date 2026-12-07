import { url } from "../site.js"

/** SkySlip, the Mac app that brings Daily to the notch. */
export const skyslip = {
  name: "SkySlip",
  href: url("products/skyslip/"),
  /** The latest release's zip. Unset until the first public release: the pages
   *  then say the Mac app is coming soon instead of offering a download. */
  download: undefined as string | undefined,
  /** The Terminal install, shown under the download button. It installs the
   *  latest release into Applications, and macOS opens it without the "Open
   *  Anyway" step a browser download needs. Unset until the first public
   *  release, like download:
   *  curl -fsSL https://github.com/nobodyme/skyslip/releases/latest/download/install.sh | sh */
  install: undefined as string | undefined,
  requires: "macOS 14 or later",
  /** The one line on SkySlip's card on the Products page. */
  pitch: "Keeping up with AI shouldn't be a full-time job.",
  /** What search engines and link previews show for SkySlip's own page. */
  description: "SkySlip is a small Mac app that drops each morning's AI news, curated by AI, from the top of your screen.",
}

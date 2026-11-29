import { url } from "../site.js"

/** SkySlip, the Mac app that brings Daily to the notch. */
export const skyslip = {
  name: "SkySlip",
  href: url("products/skyslip/"),
  /** The latest release's zip. Unset until the first public release: the pages
   *  then say the Mac app is coming soon instead of offering a download. */
  download: undefined as string | undefined,
  requires: "macOS 14 or later",
  summary:
    "Keeping up with AI shouldn't be a full-time job. SkySlip drops Daily's AI news from the top of your Mac's screen every morning, so you and your team stay up to date.",
}

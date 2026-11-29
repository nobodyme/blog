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
    "Daily's AI news in your MacBook's notch, so you and everyone on your team stay up to date. Once a day it drops down with the top story; click it for the rest.",
}

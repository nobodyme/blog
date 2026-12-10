/** Sends an event to Google Analytics. Layout.astro only defines `gtag` on the
 *  live site for readers who haven't opted out, so anywhere else (dev,
 *  preview, `?notrack=1`) this does nothing. Event names are the ones marked
 *  as key events in GA, so renaming one here means renaming it there too. */
export function track(name: string, params?: Record<string, string>) {
  ;(window as { gtag?: (...args: unknown[]) => void }).gtag?.("event", name, params)
}

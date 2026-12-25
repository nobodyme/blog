// `npm run preview`: astro preview, but it stops if the port you asked for is
// already taken.
//
// astro preview doesn't notice a server that holds the port on the other kind of
// address: with an old one on [::1], a new one on 0.0.0.0 starts and says it's
// ready, while http://localhost still reaches the old one. When that one has
// stopped answering, every request to it hangs until something times out.
import net from "node:net"

const HOSTS = ["127.0.0.1", "::1"]

/** The --port given, or undefined: without one, Astro picks a free port. */
function askedPort(/** @type {string[]} */ args) {
  const index = args.findLastIndex(
    a => a === "--port" || a.startsWith("--port="),
  )
  if (index === -1) return undefined
  return Number(args[index].split("=")[1] ?? args[index + 1])
}

/** Whether something accepts connections there, even if it never answers. */
function isTaken(/** @type {string} */ host, /** @type {number} */ port) {
  return new Promise(resolve => {
    const socket = net.connect({ host, port })
    const done = (/** @type {boolean} */ taken) => {
      socket.destroy()
      resolve(taken)
    }
    socket.setTimeout(1000, () => done(true))
    socket.once("connect", () => done(true))
    socket.once("error", () => done(false))
  })
}

const port = askedPort(process.argv.slice(2))
if (port) {
  for (const host of HOSTS) {
    if (await isTaken(host, port)) {
      console.error(
        `Port ${port} is already in use on ${host}. Use another --port, or see what has it: lsof -nP -iTCP:${port} -sTCP:LISTEN`,
      )
      process.exit(1)
    }
  }
}

// The same process, so stopping this one stops the server.
process.argv.splice(2, 0, "preview")
await import("../node_modules/astro/bin/astro.mjs")

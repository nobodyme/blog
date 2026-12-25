// Files that sit next to posts in content/blog/ (images, audio, ...) and how they
// are published at /<path relative to content/blog>. Shared by the build
// hook and the dev-server middleware in astro.config.mjs, and by the
// rehype-images plugin that links to them, so all three agree on the rules.
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"

export const CONTENT_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
}

/** Only these extensions are published; markdown sources and dotfiles never are. */
export const isPublishable = (/** @type {string} */ relPath) => {
  const parts = relPath.split(/[\\/]/)
  if (parts.some(p => p === "" || p === "." || p === ".." || p.startsWith(".")))
    return false
  return Object.hasOwn(CONTENT_TYPES, path.extname(relPath).toLowerCase())
}

/**
 * Resolve a URL-ish path relative to postsDir to a real file inside postsDir,
 * or null. Rejects traversal, symlinks pointing outside, directories and
 * anything that isn't publishable.
 * @param {string} postsDir absolute, real path of content/blog
 * @param {string} relPath e.g. "aws-ai-league/finalists.png"
 */
export function resolvePostAsset(postsDir, relPath) {
  if (!isPublishable(relPath)) return null
  const candidate = path.resolve(postsDir, relPath)
  let real
  try {
    real = fs.realpathSync(candidate)
  } catch {
    return null
  }
  if (!real.startsWith(postsDir + path.sep)) return null
  if (!fs.statSync(real).isFile()) return null
  return real
}

/** Every publishable file under postsDir, as paths relative to it (posix separators). */
export function listPostAssets(postsDir, dir = postsDir) {
  /** @type {string[]} */
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue
    const abs = path.join(dir, entry.name)
    const rel = path.relative(postsDir, abs).split(path.sep).join("/")
    if (entry.isDirectory()) out.push(...listPostAssets(postsDir, abs))
    else if (resolvePostAsset(postsDir, rel)) out.push(rel)
  }
  return out
}

/** Longest side of a published full-size photo; camera originals can be 5000px+. */
export const MAX_PHOTO_SIDE = 2000

/**
 * How photos and screenshots are re-encoded, as gatsby-remark-images did: JPEG
 * q50 progressive, PNG palette, both rotated upright according to their EXIF
 * orientation. JPEGs (photos) are also capped at MAX_PHOTO_SIDE. PNGs are left at
 * full size: they are screenshots and diagrams whose text must stay readable
 * when zoomed.
 */
const JPEG = {
  resize: {
    width: MAX_PHOTO_SIDE,
    height: MAX_PHOTO_SIDE,
    fit: /** @type {const} */ ("inside"),
    withoutEnlargement: true,
  },
  output: { quality: 50, progressive: true },
}
const PNG = { output: { palette: true, quality: 50, compressionLevel: 9 } }

/**
 * Write the published copy of a post asset: JPEGs and PNGs are re-encoded (see
 * above), other files are copied.
 *
 * Re-encoding was most of the build's time, so its results are kept in cacheDir,
 * named after everything that decides them: the source's bytes, the settings and
 * the sharp version. Changing any of those makes a new entry, so an entry never
 * goes stale.
 * @param {string} src absolute source path
 * @param {string} dest absolute destination path
 * @param {string} cacheDir absolute path of the cache folder
 */
export async function publishPostAsset(src, dest, cacheDir) {
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  const ext = path.extname(src).toLowerCase()
  const isJpeg = ext === ".jpg" || ext === ".jpeg"
  try {
    if (!isJpeg && ext !== ".png") {
      fs.copyFileSync(src, dest)
      return
    }
    const source = fs.readFileSync(src)
    const key = crypto
      .createHash("sha256")
      .update(JSON.stringify([isJpeg ? JPEG : PNG, sharp.versions]))
      .update(source)
      .digest("hex")
    const cached = path.join(cacheDir, key + (isJpeg ? ".jpg" : ".png"))
    if (!fs.existsSync(cached)) {
      const image = sharp(source).rotate()
      const encoded = isJpeg
        ? image.resize(JPEG.resize).jpeg(JPEG.output)
        : image.png(PNG.output)
      fs.mkdirSync(cacheDir, { recursive: true })
      // Written under another name first, so a build that's stopped halfway
      // can't leave half an image for the next one to publish.
      const partial = `${cached}.${process.pid}.tmp`
      await encoded.toFile(partial)
      fs.renameSync(partial, cached)
    }
    fs.copyFileSync(cached, dest)
  } catch (error) {
    throw new Error(`Could not publish post asset ${src}: ${error.message}`, {
      cause: error,
    })
  }
}

/** Image size as displayed, i.e. after applying any EXIF rotation. */
export async function displayedImageSize(file) {
  try {
    const meta = await sharp(file).metadata()
    const { width, height } = meta.autoOrient ?? meta
    return { width, height, format: meta.format }
  } catch (error) {
    throw new Error(`Could not read image ${file}: ${error.message}`, {
      cause: error,
    })
  }
}

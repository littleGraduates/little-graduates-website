// After the build, gives every plain <img src="/media/..."> smaller WebP copies
// and a srcset, so phones never download full-size photos. It works on the built
// HTML, so photos that staff add in the CMS or in a blog post are covered too.
//
// Set `data-sizes` on an <img> to describe its layout width; otherwise it is
// treated as a full-width image in the 760px reading column.
//
// The photo at the top of a page (loading="eager") is what a phone waits for, so it
// also gets AVIF copies, which are about half the size. Older browsers use the WebP.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const WIDTHS = [400, 600, 800, 1000, 1200, 1600];
const ENCODING = { webp: { quality: 76 }, avif: { quality: 52, effort: 1 } };
const DEFAULT_SIZES = '(max-width: 800px) calc(100vw - 40px), 760px';
const IMG = /<img\b[^>]*>/g;
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const decode = (value) => value.replaceAll('&amp;', '&').replaceAll('&#38;', '&');

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries.filter((e) => e.isFile() && e.name.endsWith('.html')).map((e) => path.join(e.parentPath, e.name));
}

export default function responsiveImages() {
  return {
    name: 'responsive-images',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const outDir = path.join(root, 'media', 'r');
        await mkdir(outDir, { recursive: true });
        const cache = new Map();

        const variants = (src, format = 'webp') => {
          const key = `${format}:${src}`;
          if (!cache.has(key)) cache.set(key, make(src, format));
          return cache.get(key);
        };
        async function make(src, format) {
          let input;
          try {
            input = await readFile(path.join(root, decodeURIComponent(decode(src))));
          } catch {
            logger.warn(`missing image: ${src}`);
            return null;
          }
          const meta = await sharp(input).metadata();
          const turned = (meta.orientation ?? 1) >= 5;
          const width = turned ? meta.height : meta.width;
          const height = turned ? meta.width : meta.height;
          const widths = WIDTHS.filter((w) => w < width);
          if (width <= WIDTHS.at(-1)) widths.push(width);
          const name = path.parse(src).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
          const hash = createHash('sha1').update(input).digest('hex').slice(0, 8);
          const srcset = await Promise.all(widths.map(async (w) => {
            const file = `${name}-${hash}-${w}.${format}`;
            await writeFile(path.join(outDir, file), await sharp(input).rotate().resize({ width: w }).toFormat(format, ENCODING[format]).toBuffer());
            return `/media/r/${file} ${w}w`;
          }));
          return { width, height, srcset: srcset.join(', ') };
        }

        const files = await htmlFiles(root);
        await Promise.all(files.map(async (file) => {
          const html = await readFile(file, 'utf8');
          const tags = [...new Set(html.match(IMG) ?? [])].filter((tag) => {
            const src = attr(tag, 'src');
            return src?.startsWith('/media/') && /\.(jpe?g|png|webp)$/i.test(src) && !attr(tag, 'srcset') && !/\sdata-raw\b/.test(tag);
          });
          if (!tags.length) return;
          let next = html;
          for (const tag of tags) {
            const made = await variants(attr(tag, 'src'));
            if (!made) continue;
            const sizes = attr(tag, 'data-sizes') ?? DEFAULT_SIZES;
            let extra = ` srcset="${made.srcset}" sizes="${sizes}"`;
            if (!attr(tag, 'width')) extra += ` width="${made.width}" height="${made.height}"`;
            if (!attr(tag, 'loading')) extra += ' loading="lazy"';
            if (!attr(tag, 'decoding')) extra += ' decoding="async"';
            const clean = tag.replace(/\sdata-sizes="[^"]*"/, '');
            let markup = clean.replace(/^<img/, `<img${extra}`);
            if (attr(tag, 'loading') === 'eager') {
              const avif = await variants(attr(tag, 'src'), 'avif');
              markup = `<picture><source type="image/avif" srcset="${avif.srcset}" sizes="${sizes}">${markup}</picture>`;
            }
            next = next.replaceAll(tag, markup);
          }
          await writeFile(file, next);
        }));
        logger.info(`${cache.size} sets of photo sizes made`);
      },
    },
  };
}

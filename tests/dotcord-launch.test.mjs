import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const home = readFileSync(new URL('../components/portfolio-home.tsx', import.meta.url), 'utf8')
const css = readFileSync(new URL('../components/portfolio-home.module.css', import.meta.url), 'utf8')

test('Dotcord launch film is first, responsive, and not a case-study card', () => {
  assert.match(home, /<DotcordLaunchCard \/>\s*\{visible\.map/)
  assert.doesNotMatch(home, /href: "\/projects\/dotcord"/)
  assert.match(home, /matchMedia\("\(max-width: 900px\)"\)/)
  assert.match(home, /portrait \? "dotcord-vertical" : "dotcord-landscape"/)
  assert.match(home, /portrait !== null/)
  assert.match(home, /controls\s+playsInline\s+preload="metadata"/)
  assert.match(css, /\.launch-media[^}]+aspect-ratio: 16 \/ 9/)
  assert.match(css, /@media \(max-width: 900px\)\s*\{\s*\.launch-media[^}]+aspect-ratio: 9 \/ 16/)
  for (const name of ['dotcord-vertical', 'dotcord-landscape']) {
    for (const extension of ['mp4', 'webp']) assert.ok(existsSync(new URL(`../public/videos/${name}.${extension}`, import.meta.url)))
  }
})

test('previously shared Dotcord links reach the launch video', () => {
  const route = readFileSync(new URL('../app/projects/dotcord/page.tsx', import.meta.url), 'utf8')
  assert.match(route, /permanentRedirect\("\/#dotcord"\)/)
  assert.match(home, /id="dotcord"/)
  assert.doesNotMatch(readFileSync(new URL('../app/sitemap.ts', import.meta.url), 'utf8'), /\/projects\/dotcord/)
})

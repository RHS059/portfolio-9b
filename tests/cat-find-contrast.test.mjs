import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../public/cat-find/agent.css', import.meta.url), 'utf8')
const roles = Object.fromEntries(
  Array.from(css.matchAll(/--md-sys-color-([a-z-]+):\s*(#[\da-f]{6});/gi), m => [m[1], m[2]])
)

function luminance(role) {
  const value = roles[role]
  assert.ok(value, 'Missing color role ' + role)
  const [r,g,b] = value.slice(1).match(/../g).map(channel => {
    const s = parseInt(channel,16)/255
    return s <= .04045 ? s/12.92 : ((s+.055)/1.055)**2.4
  })
  return .2126*r + .7152*g + .0722*b
}

// Compare unrounded values. This checks the theme pairs, not every rendered state.
function check(foreground, background, minimum) {
  const a = luminance(foreground) + .05
  const b = luminance(background) + .05
  const ratio = Math.max(a,b)/Math.min(a,b)
  assert.ok(ratio >= minimum, foreground + ' on ' + background + ' has contrast ' + ratio.toFixed(3))
}

const paper = ['surface','surface-container-low','surface-container']
test('Cat Find uses a white page and a separate shaded composer', () => {
  assert.equal(roles.surface, '#ffffff')
  assert.notEqual(roles['surface-container'], roles.surface)
})

test('Cat Find reading text, hints and button labels pass the 4.5 to 1 minimum', () => {
  for (const bg of [...paper,'surface-container-high','surface-container-highest']) {
    check('on-surface',bg,4.5)
    check('on-surface-variant',bg,4.5)
  }
  check('on-primary','primary',4.5)
  check('on-primary-container','primary-container',4.5)
  check('inverse-on-surface','inverse-surface',4.5)
})

test('Cat Find field boundaries, action icons and keyboard focus meet 3 to 1', () => {
  for (const bg of paper) {
    check('outline',bg,3)
    check('primary',bg,3)
  }
  check('primary','surface-container-highest',3)
})

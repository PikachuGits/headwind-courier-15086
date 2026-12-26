import { C, ink, paper, gold, red, line, path, poly, dot, box, at } from './ink.js'

export function letter(c: C, x: number, y: number, z: number) {
  at(c, x, y, z, () => {
    box(c, ink, -18, -12, 36, 25, 3)
    box(c, paper, -16, -10, 32, 21, 1)
    line(c, '#c67d50', 1.5, -15, -9, 0, 2, 15, -9)
    dot(c, red, 0, 2, 4)
    dot(c, gold, 0, 2, 1.8)
  })
}
function sail(c: C, f: number) {
  // Bamboo spar, silk panels, swallow-tail ribbons.
  path(c, red, 'M-135 -93 Q-164 -75 -182 -83 L-170 -88 L-186 -92 Q-153 -87 -133 -109')
  poly(c, ink, -148, -89, -12, -157, 146, -109, 56, -80, -10, -95, -65, -66)
  poly(c, paper, -140, -89, -12, -153, 139, -109, 55, -84, -10, -99, -66, -70)
  poly(c, '#ff7443', -140, -89, -12, -153, -67, -70)
  poly(c, red, -140, -89, -12, -153, -95, -80)
  poly(c, '#ff7443', -12, -153, 139, -109, 55, -84)
  poly(c, red, -12, -153, 139, -109, 92, -97)
  line(c, gold, 3, -127, -85, -12, -150, 126, -105)
  line(c, '#bc7046', 2, -67, -71, -12, -151, 56, -84)
  poly(c, red, -12, -141, 4, -120, -12, -104, -28, -120)
  poly(c, gold, -12, -132, -5, -120, -12, -112, -19, -120)
  line(c, ink, 2.5, -116, -86, -15, -55, 115, -103)
  line(c, ink, 4, -11, -112, -14, -50)
  line(c, gold, 2, -11, -111, -14, -52)
  dot(c, gold, 136, -108, 4)
  line(c, red, 3, 136, -106, 134 - f * 3, -89)
}
export function courier(c: C, pose: string, phase: number) {
  const f = Math.sin(phase),
    glide = pose === 'glide',
    run = pose === 'run'
  if (glide) sail(c, f)
  c.translate(0, run ? -Math.abs(f) * 4 : pose === 'idle' ? f : 0)
  if (glide) c.rotate(0.19)
  if (run) c.rotate(0.095)
  // Tail and boots
  path(c, ink, 'M-13 -34L-54 -35L-40 -25L-53 -20L-17 -16Z')
  path(c, '#518992', 'M-22 -31L-47 -32L-30 -27Z')
  for (const s of [-1, 1]) {
    const x = s * (run ? f * 23 : 9) + (glide ? -16 : 0),
      y = glide
        ? -9 + s * 4
        : pose === 'jump'
          ? -7 + s * 6
          : run
            ? -Math.max(0, s * Math.cos(phase)) * 13
            : -3
    line(c, ink, 8, s * 7, -21, x, y, x + 8, y)
    line(c, gold, 4, x, y - 2, x + 7, y - 2)
  }
  dot(c, ink, -3, -35, 27, 25)
  dot(c, paper, 1, -34, 22, 21)
  path(c, '#387781', 'M-25 -43Q8 -50 12 -16L-13 -14Q-27 -20 -25 -43')
  line(c, '#884634', 6, 16, -51, -10, -16)
  line(c, gold, 2, 16, -51, -10, -16)
  // Scarf
  at(c, -18, -52, 1, () => {
    c.scale(1, 1 + 0.22 * f)
    path(c, red, 'M4 1 C-29 -26 -48 0 -89 -23L-79 -10L-95 -8C-67 10 -31 -9 1 9')
    path(c, '#ff8443', 'M-4 0 Q-20 -13 -42 -10 Q-18 -9 -4 5')
    path(c, '#b12d31', 'M-2 4 Q-28 8 -61 2L-49 12L-61 15Q-26 22 -2 4')
  })
  // Aviator hood and face
  path(c, ink, 'M-28 -71Q-18 -110 21 -93Q39 -86 36 -60Q29 -38 -7 -43Q-31 -48 -28 -71')
  path(c, '#286071', 'M-23 -70Q-15 -104 18 -90L24 -77Z')
  path(c, ink, 'M-15 -86L-40 -92Q-35 -79 -20 -77M-20 -77L-43 -81Q-36 -70 -20 -69')
  path(c, paper, 'M-8 -66 Q4 -85 29 -77 Q40 -49 14 -47 Q-9 -44 -17 -58Z')
  path(c, ink, 'M30 -70Q45 -69 49 -61L31 -59Z')
  poly(c, gold, 32, -68, 44, -63, 32, -61)
  dot(c, ink, 20, -65, 3.5, 5)
  dot(c, 'white', 21, -67, 1.2)
  dot(c, '#ffb380', 8, -58, 5, 2.6)
  line(c, '#ab633f', 6, -25, -66, 22, -90)
  for (const x of [30, 8]) {
    dot(c, ink, x, -86, 13)
    dot(c, gold, x, -86, 10.5)
    dot(c, ink, x, -86, 8)
    dot(c, '#4fabb6', x, -86, 6)
    line(c, paper, 2.5, x - 3, -86, x + 1, -90)
  }
  dot(c, '#b35f36', -17, -65, 10)
  dot(c, gold, -17, -65, 7)
  dot(c, ink, -17, -65, 4)
  path(c, red, 'M-22 -56Q-6 -44 24 -50L20 -40Q-10 -34 -24 -48Z')
  path(c, '#ff874d', 'M-14 -48Q4 -42 22 -48Q9 -39 -14 -48')
  at(c, -29, -34, 1, () => {
    c.rotate(-0.19)
    box(c, ink, -16, -16, 32, 34, 6)
    box(c, '#b44b30', -13, -14, 26, 29, 4)
    letter(c, 0, -1, 0.66)
  })
  at(c, -3, -37, 1, () => {
    c.rotate(glide ? -1.72 : run ? 0.8 * f : 1)
    path(c, ink, 'M-4 -5Q-16 10 20 20Q23 -6 -4 -5')
    path(c, '#548e96', 'M0 -2Q-11 7 16 15L10 7L16 9Q10 -2 0 -2')
  })
}

export const colors = {
  Mint: ['#bcffef', '#4befca', '#129aa6'],
  Pink: ['#ffdef1', '#ff8bbb', '#ea478f'],
  Lilac: ['#e8deff', '#bc97ff', '#8053df'],
  Blue: ['#cefcff', '#62dafa', '#3786ea'],
  Peach: ['#ffedc5', '#ffae75', '#f26c55'],
}
const shapes = {
  Stars:
    '<path fill="#ffdb49" stroke="#ed9c25" d="M0-15 5-6 16-4 8 4 10 15 0 10-10 15-8 4-16-4-5-6Z"/>',
  Hearts:
    '<path fill="#ff588e" stroke="#d73473" d="M0 14Q-23-1-12-11Q-5-16 0-9Q6-16 13-10Q22 0 0 14"/>',
  Pearls:
    '<circle r="12" fill="#fff" stroke="#aca4f3"/><path stroke="#e5d8ff" fill="none" stroke-width="6" d="M-7 4Q0 14 8 2"/>',
  Flowers:
    Array.from(
      { length: 5 },
      (_, i) =>
        '<circle fill="#fff" r="7" cy="-8" transform="rotate(' +
        i * 72 +
        ')"/>',
    ).join('') + '<circle r="6" fill="#ffba32"/>',
  Sprinkles:
    '<path stroke-linecap="round" stroke-width="7" stroke="#ff518c" d="M-11 4l6-12"/><path stroke="#ffdf3b" stroke-width="7" stroke-linecap="round" d="M2 3l9 7"/><circle cy="-10" cx="9" r="4" fill="#50e4d9"/>',
}
export const extras = Object.keys(shapes)
export function charm(key, x, y, s = 1, a = 0) {
  return (
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ') rotate(' +
    a +
    ') scale(' +
    s +
    ')" stroke-width="2" stroke-linejoin="round">' +
    shapes[key] +
    '</g>'
  )
}
export function icon(key) {
  if (colors[key])
    return (
      '<i style="--light:' +
      colors[key][0] +
      ';--mid:' +
      colors[key][1] +
      ';--dark:' +
      colors[key][2] +
      '"></i>'
    )
  return (
    '<svg aria-hidden="true" viewBox="-20 -20 40 40">' +
    charm(key, 0, 0) +
    '</svg>'
  )
}
export function slime(color = 'Mint', toppings = []) {
  const [light, mid, dark] = colors[color] ?? ['#ffffff', '#fafaff', '#b5b1dd']
  const points = [
    [98, 155],
    [296, 108],
    [210, 56],
    [289, 206],
    [140, 92],
    [347, 178],
    [163, 224],
    [64, 206],
    [255, 81],
    [121, 202],
    [236, 231],
    [183, 78],
  ]
  return `<svg aria-hidden="true" viewBox="0 0 410 302">
  <defs>
    <radialGradient id="goo" cx=".43" cy=".27" r=".74"><stop stop-color="${light}"/><stop offset=".64" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
    <linearGradient id="glass" x2="0" y2="1"><stop stop-color="#efffff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity=".86"/></linearGradient>
  </defs>
  <ellipse cx="205" cy="274" rx="165" ry="18" fill="#934178" opacity=".16"/>
  <ellipse cx="205" cy="180" rx="186" ry="54" fill="#b7ecfc" stroke="#fff" stroke-width="8"/>
  <g class="blob">
  <path d="M30 190C24 152 70 154 83 113S119 31 174 34C223 37 230 8 277 40C321 70 307 126 349 144Q402 170 369 208C315 259 78 254 30 190Z" fill="url(#goo)" stroke="${dark}" stroke-width="4"/>
  <path d="M98 113Q115 46 175 51Q124 62 109 113Z" fill="white" opacity=".86"/>
  <g fill="white"><ellipse cx="124" cy="84" rx="16" ry="8" transform="rotate(-48 124 84)"/><circle cx="96" cy="128" r="6"/><ellipse cx="278" cy="57" rx="13" ry="6" transform="rotate(35 278 57)"/><ellipse cx="64" cy="169" rx="10" ry="5" transform="rotate(-40 64 169)"/></g>
  ${[148, 262].map((x) => `<ellipse cx="${x}" cy="145" rx="14" ry="18" fill="#382558"/><circle cx="${x - 4}" cy="138" r="5" fill="white"/><ellipse cx="${x + (x < 205 ? -17 : 17)}" cy="171" rx="17" ry="8" fill="#ff83aa" opacity=".8"/>`).join('')}
  <path d="M190 157Q205 181 220 157" stroke="#382558" stroke-linecap="round" stroke-width="7" fill="none"/>
  ${toppings.length ? points.map(([x, y], i) => charm(toppings[i % toppings.length], x, y, i % 3 === 1 ? 0.65 : 0.93, ((i * 37) % 60) - 30)).join('') : ''}
  </g>
  <path d="M19 182C35 316 373 316 391 182C360 247 49 247 19 182Z" fill="url(#glass)" stroke="#fff" stroke-width="5"/>
  <path d="M19 182C31 250 372 250 391 182" stroke="#b2d5ee" stroke-width="15" fill="none"/>
  <path d="M19 179C31 247 372 247 391 179M68 228Q90 249 127 255" stroke="#fff" stroke-linecap="round" stroke-width="8" fill="none"/>
  ${[
    [40, 99],
    [343, 65],
    [376, 116],
    [74, 46],
  ]
    .map(
      ([x, y], i) =>
        `<path transform="translate(${x} ${y}) scale(${i % 2 ? 1 : 0.6})" d="M0-21Q3-3 16 0Q3 3 0 21Q-3 3-16 0Q-3-3 0-21" fill="#ffdc4e" stroke="white" stroke-width="3"/>`,
    )
    .join('')}
  </svg>`
}

export function jar({ dye, toppings }) {
  const [light, mid, dark] = colors[dye]
  return `<svg viewBox="0 0 100 116" aria-hidden="true">
    <ellipse cx="50" cy="109" rx="43" ry="6" fill="#5a2452" opacity=".16"/>
    <rect x="8" y="19" width="84" height="89" rx="19" fill="#f4ffff" stroke="#70639a" stroke-width="3"/>
    <rect x="13" y="34" width="74" height="69" rx="15" fill="${dark}"/>
    <rect x="13" y="32" width="74" height="64" rx="15" fill="${mid}"/>
    <ellipse cx="50" cy="39" rx="35" ry="9" fill="${light}"/>
    ${[
      [31, 57],
      [67, 55],
      [49, 81],
      [24, 85],
      [75, 84],
    ]
      .map(([x, y], i) =>
        charm(
          toppings[i % toppings.length],
          x,
          y,
          i > 2 ? 0.44 : 0.81,
          i * 23 - 15,
        ),
      )
      .join('')}
    <path d="M17 50v18M17 74v3" fill="none" stroke="white" stroke-width="5" opacity=".72" stroke-linecap="round"/>
    <rect x="9" y="7" width="82" height="21" rx="7" fill="#8251ce" stroke="#583585" stroke-width="3"/>
    <path d="M16 13h67" stroke="#d0acff" stroke-width="5" stroke-linecap="round"/>
    <path d="M21 19v6m10-6v6m10-6v6m10-6v6m10-6v6m10-6v6m10-6v6" stroke="#61369e" stroke-width="4"/>
  </svg>`
}

// Three little garden visitors and Clover, the supply shop keeper.
export function friend(index) {
  const [coat, trim] = [
    ['#ffb05b', '#e47654'],
    ['#b19afa', '#8152c5'],
    ['#77dfcd', '#39afa8'],
    ['#ff98bb', '#df649d'],
  ][index]
  return `<svg aria-hidden="true" viewBox="0 0 200 190">
   <path d="M36 188Q40 122 100 121Q160 122 164 188" fill="${trim}" stroke="#542e63" stroke-width="4"/>
   <path d="M46 86 Q${index === 1 ? 15 : 0} -33 75 48M154 86Q${index === 1 ? 185 : 200} -33 125 48" fill="${trim}" stroke="#542e63" stroke-width="5"/>
   <path d="M100 30C151 30 183 64 181 107C179 171 21 171 19 107C17 64 49 30 100 30Z" fill="${coat}" stroke="#542e63" stroke-width="4"/>
   <path d="M100 42Q62 28 64 9Q94 3 100 33Q112 3 139 11Q138 34 100 42" fill="#68dc80" stroke="#38775c" stroke-width="4"/>
   <ellipse cx="100" cy="112" rx="59" ry="36" fill="#fff4de"/>
   ${[66, 134].map((x) => `<ellipse cx="${x}" cy="94" rx="8" ry="11" fill="#402556"/><circle cx="${x - 2}" cy="90" r="3" fill="white"/><ellipse cx="${x}" cy="115" rx="11" ry="5" fill="#ff9fa6"/><ellipse cx="${x}" cy="175" rx="22" ry="13" fill="${coat}" stroke="#542e63" stroke-width="4"/>`).join('')}
   <path d="M87 112Q100 133 113 112" stroke="#402556" stroke-width="5" fill="none" stroke-linecap="round"/>
   ${charm(['Stars', 'Hearts', 'Flowers', 'Flowers'][index], 145, 51, 0.95, 15)}
  </svg>`
}

export function register(count) {
  return `<svg aria-hidden="true" viewBox="0 0 280 205">
 <ellipse cx="140" cy="192" rx="132" ry="10" fill="#573476" opacity=".18"/>
 <g stroke="#423064" stroke-width="5" stroke-linejoin="round">
 <rect x="148" y="6" width="93" height="59" rx="12" fill="#633f99"/>
 <rect x="157" y="14" width="75" height="39" rx="5" fill="#b8ffdf"/>
 <path d="M54 61H225Q244 61 248 80L269 151H11L32 80Q36 61 54 61Z" fill="#fe82aa"/>
 <rect x="10" y="137" width="260" height="54" rx="12" fill="#bc72f0"/>
 <rect x="29" y="150" width="222" height="26" rx="12" fill="#4d3069"/>
 <rect x="139" y="84" width="94" height="34" rx="13" fill="#ffdf55"/>
 </g>
 ${Array.from({ length: 6 }, (_, i) => `<rect x="${50 + 26 * (i % 3)}" y="${80 + 24 * Math.floor(i / 3)}" width="20" height="16" rx="5" fill="white"/>`).join('')}
 <text x="195" y="45" text-anchor="middle" font-size="36" fill="#403269">${count}</text>
 </svg>`
}

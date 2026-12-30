// 2.19.29: every way to play shows itself: a little scene on its card that moves while a mouse is on it, or after a tap.
// It stands still off screen and with animations turned off (there only a tap plays it, once). Only transform and opacity move.
(() => {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const G = '#3DDC97', R = '#FF5468', Y = '#FFC24D', B = '#6CB8FF', V = '#A99BFF', K = '#17143B', W = '#FFF6E0', L = '#8C86C9';
  const T = 3600;
  // one moving part: [what, when it starts (0-1)] around a piece of SVG
  const p = (move, at, svg) => `<g data-m="${move}" data-at="${at}">${svg}</g>`;
  const at = (x, y, svg, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${svg}</g>`;
  const face = (x, c, y = 66) => at(x, y, `<circle r="17" fill="${c}"/><circle cx="-6" cy="-2" r="2.6" fill="${K}"/><circle cx="6" cy="-2" r="2.6" fill="${K}"/><path d="M-6 6Q0 11 6 6" stroke="${K}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
  const hat = (x, y = 66) => at(x, y, `<path d="M-19 -10Q0 -17 19 -10L18 -5Q0 -12 -18 -5Z" fill="${K}"/><path d="M-11 -12L-8 -25Q0 -21 8 -25L11 -12Q0 -16 -11 -12Z" fill="${K}"/><path d="M-10 -13Q0 -17 10 -13L10 -16Q0 -20 -10 -16Z" fill="${R}"/>`);
  const say = (x, y, inner, c = W) => at(x, y, `<path d="M-15 -13H15Q19 -13 19 -9V7Q19 11 15 11H4L0 18L-4 11H-15Q-19 11 -19 7V-9Q-19 -13 -15 -13Z" fill="${c}"/>${inner}`);
  const ink = (s, c = K, z = 17) => `<text text-anchor="middle" y="5" font-size="${z}" font-weight="900" fill="${c}">${s}</text>`;
  const Q = '<tspan class="ar">؟</tspan><tspan class="en">?</tspan>', q = ink(Q), line = `<path d="M-10 -1H10" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`;
  const X = [40, 93, 147, 200], four = (c = [Y, B, G, V]) => X.map((x, i) => face(x, c[i])).join('');
  const card = (x, inner, c = W) => at(x, 48, `<rect x="-22" y="-30" width="44" height="60" rx="8" fill="${c}"/>${inner}`);
  const num = (n) => `<tspan class="ar">${'٠١٢٣٤٥'[n]}</tspan><tspan class="en">${n}</tspan>`;
  const S = {
    classic: () => four() + X.slice(0, 3).map((x, i) => p('talk', .08 + i * .17, say(x, 28, q))).join('') + p('drop', .66, hat(200)),
    question: () => four() + X.map((x, i) => p('pop', .1 + i * .14, say(x, 28, i === 2 ? q.replace(K, W) : q, i === 2 ? R : W))).join(''),
    fingers: () => four() + X.map((x, i) => p('pop', .3, say(x, 26, ink(num(i === 2 ? 5 : 2), i === 2 ? W : K, 19), i === 2 ? R : W))).join('') + p('hop', .6, face(147, G)),
    partners: () => face(93, B) + face(147, G) + p('from-l', .15, face(40, Y) + hat(40)) + p('from-r', .15, face(200, V) + hat(200)) + p('pop', .55, say(120, 24, ink('?', K).replace('?', '♥').replace(K, R))),
    jobs: () => `<path d="M76 40L120 12L164 40V88H76Z" fill="${L}"/><rect x="108" y="58" width="24" height="30" rx="3" fill="${K}"/>` + face(40, Y) + face(200, B) + p('drop', .2, at(40, 48, `<path d="M-13 4V-5Q-22 -12 -11 -17Q0 -26 11 -17Q22 -12 13 -5V4Z" fill="${W}"/>`)) + p('drop', .45, at(200, 49, `<path d="M-18 3Q-16 -15 0 -15Q16 -15 18 3Z" fill="${Y}"/><path d="M-22 4H22" stroke="${Y}" stroke-width="5" stroke-linecap="round"/>`)) + p('pop', .68, at(120, 74, ink(Q, Y, 22))),
    oneword: () => four() + X.map((x, i) => p('pop', .08 + i * .17, say(x, 28, line))).join(''),
    mrwhite: () => face(60, B) + p('from-r', .15, at(180, 66, `<circle r="17" fill="${W}"/><circle cx="-6" cy="-2" r="2.6" fill="${K}"/><circle cx="6" cy="-2" r="2.6" fill="${K}"/>`)) + p('pop', .4, card(120, line)) + p('pop', .65, say(180, 27, q)),
    agent: () => face(60, Y) + hat(60) + p('from-r', .15, face(112, G)) + p('pop', .45, at(86, 28, `<path d="M-10 0L-2 8L12 -8" stroke="${G}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)) + face(200, B) + p('pop', .65, say(200, 27, q)),
    surprise: () => four() + X.map((x, i) => p('blink', .08 + i * .18, hat(x))).join('') + p('pop', .82, at(120, 26, ink(Q, Y, 30))),
    charades: () => p('swing', .1, at(75, 50, `<circle cy="-24" r="10" fill="${Y}"/><path d="M0 -12V12M0 -6L-18 -16M0 -6L18 2M0 12L-11 32M0 12L11 32" stroke="${Y}" stroke-width="7" stroke-linecap="round" fill="none"/>`)) + face(150, B) + face(200, G) + p('pop', .4, say(150, 27, q)) + p('pop', .65, say(200, 27, q)),
    teams: () => face(50, B) + face(90, B) + face(150, R) + face(190, R) + p('grow', .2, `<rect x="40" y="12" width="60" height="26" rx="6" fill="${B}"/>`) + p('grow', .5, `<rect x="140" y="22" width="60" height="16" rx="6" fill="${R}"/>`),
    double: () => face(40, B) + face(200, G) + p('pop', .2, card(92, `<circle r="13" fill="#FF9F43"/><path d="M0 -13V-19" stroke="${G}" stroke-width="5" stroke-linecap="round"/>`)) + p('pop', .5, card(148, `<ellipse rx="15" ry="11" fill="${Y}"/><path d="M12 -8L17 -14" stroke="${G}" stroke-width="5" stroke-linecap="round"/>`)),
    detective: () => face(70, Y) + face(160, V) + p('seek', .1, at(70, 62, `<circle r="23" fill="none" stroke="${W}" stroke-width="6"/><path d="M17 17L30 30" stroke="${W}" stroke-width="8" stroke-linecap="round"/>`)) + p('pop', .1, at(115, 28, ink(Q, Y, 26))),
    clown: () => face(120, Y) + p('pop', .15, at(120, 67, `<circle r="6" fill="${R}"/><circle cx="-18" cy="-10" r="8" fill="${R}"/><circle cx="18" cy="-10" r="8" fill="${R}"/>`)) + [[60, .35, 'from-l'], [180, .5, 'from-r']].map(([x, t, m]) => p(m, t, at(x, 60, `<path d="M${x < 120 ? '-16 0H14M6 -9L16 0L6 9' : '16 0H-14M-6 -9L-16 0L-6 9'}" stroke="${G}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`))).join('') + p('drop', .65, at(120, 24, `<path d="M0 -14V12M-9 4L0 14L9 4" stroke="${G}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)),
    silent: () => `<rect x="36" y="12" width="44" height="76" rx="8" fill="${L}"/><rect x="42" y="20" width="32" height="54" rx="3" fill="${K}"/>` + [0, 1, 2].map(i => p('talk', .08 + i * .2, say(108, 32, q))).join('') + face(170, Y) + hat(170) + p('pop', .7, `<path d="M162 73H178" stroke="${R}" stroke-width="6" stroke-linecap="round"/>`),
    lonely: () => four() + [0, 1, 3].map((i, n) => p('drop', .1 + n * .18, hat(X[i]))).join('') + p('hop', .68, face(147, G)),
    chaos: () => `<path d="M30 44L74 22V76L30 58Z" fill="${Y}"/><rect x="18" y="42" width="14" height="18" rx="4" fill="${R}"/>` + [0, 1].map(i => p('talk', .1 + i * .2, `<path d="M86 ${36 - i * 8}Q${100 + i * 12} 49 86 ${62 + i * 8}" stroke="${W}" stroke-width="6" fill="none" stroke-linecap="round"/>`)).join('') + face(170, B) + p('drop', .5, hat(170)) + p('hop', .68, at(170, 24, `<path d="M0 -14V8M-9 0L0 10L9 0" stroke="${R}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)),
    kids: () => at(120, 66, `<circle r="20" fill="${Y}"/><circle cx="-7" cy="-2" r="3.4" fill="${K}"/><circle cx="7" cy="-2" r="3.4" fill="${K}"/><path d="M-9 6Q0 15 9 6" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>`) + [[56, R, .1], [184, B, .3]].map(([x, c, t]) => p('rise', t, at(x, 40, `<path d="M0 18Q6 30 0 44" stroke="${W}" stroke-width="2.5" fill="none"/><ellipse rx="15" ry="19" fill="${c}"/>`))).join('') + [[90, .5], [120, .62], [150, .74]].map(([x, t]) => p('pop', t, at(x, 22, `<path d="M0 -11L3 -3L11 -3L5 2L7 10L0 5L-7 10L-5 2L-11 -3L-3 -3Z" fill="${Y}"/>`))).join(''),
    town: () => p('rise', .05, `<circle cx="196" cy="26" r="16" fill="${W}"/><circle cx="190" cy="22" r="13" fill="#241F5C"/>`) + `<path d="M14 90V52H46V40H74V58H100V46H132V64H164V54H226V90Z" fill="${L}"/>` + [[24, 62], [54, 50], [110, 56], [176, 64], [204, 64]].map(([x, y], i) => p('dim', .2 + i * .09, `<rect x="${x}" y="${y}" width="11" height="13" fill="${Y}"/>`)).join('') + p('pop', .72, at(84, 26, ink(Q, Y, 26))),
  };
  const MOVES = {
    pop: [{ opacity: 0, transform: 'scale(.4)' }], drop: [{ opacity: 0, transform: 'translateY(-26px)' }],
    'from-l': [{ opacity: 0, transform: 'translateX(-46px)' }], 'from-r': [{ opacity: 0, transform: 'translateX(46px)' }],
    rise: [{ opacity: 0, transform: 'translateY(36px)' }], grow: [{ opacity: 0, transform: 'scaleY(.1)' }],
  };
  const ease = 'cubic-bezier(.2,.7,.2,1)', none = 'none';
  function frames(m, t) {   // a whole round of 3.6 s for one part; it ends as the picture stands still
    const a = Math.max(.01, t), z = Math.min(.94, a + .09);
    if (MOVES[m]) { const o = MOVES[m][0]; return [{ ...o, offset: 0 }, { ...o, offset: a, easing: ease }, { opacity: 1, transform: none, offset: z }, { opacity: 1, transform: none, offset: 1 }]; }
    if (m === 'talk') { return [{ opacity: 0, transform: 'scale(.4)', offset: 0 }, { opacity: 0, transform: 'scale(.4)', offset: a, easing: ease }, { opacity: 1, transform: none, offset: z }, { opacity: 1, transform: none, offset: a + .16 }, { opacity: 0, transform: 'scale(.8)', offset: a + .19 }, { opacity: 0, transform: 'scale(.8)', offset: .97 }, { opacity: 1, transform: none, offset: 1 }]; }
    if (m === 'blink') { return [{ opacity: 0, offset: 0 }, { opacity: 0, offset: a }, { opacity: 1, offset: a + .03 }, { opacity: 1, offset: a + .14 }, { opacity: 0, offset: a + .17 }, { opacity: 0, offset: 1 }]; }
    if (m === 'dim') { return [{ opacity: 1, offset: 0 }, { opacity: 1, offset: a }, { opacity: .15, offset: a + .04 }, { opacity: .15, offset: .95 }, { opacity: 1, offset: 1 }]; }
    if (m === 'hop') { return [{ transform: none, offset: 0 }, { transform: none, offset: a, easing: 'ease-out' }, { transform: 'translateY(-9px)', offset: a + .05, easing: 'ease-in' }, { transform: none, offset: a + .1, easing: 'ease-out' }, { transform: 'translateY(-5px)', offset: a + .14, easing: 'ease-in' }, { transform: none, offset: a + .18 }, { transform: none, offset: 1 }]; }
    if (m === 'swing') { return [0, 1, 2, 3, 4, 5, 6].map(i => ({ transform: `rotate(${i % 6 === 0 ? 0 : i % 2 ? -14 : 14}deg)`, offset: i / 6, easing: 'ease-in-out' })); }
    return [{ transform: none, offset: 0 }, { transform: none, offset: .2, easing: 'ease-in-out' }, { transform: 'translateX(90px)', offset: .42 }, { transform: 'translateX(90px)', offset: .55, easing: 'ease-in-out' }, { transform: none, offset: .77 }, { transform: none, offset: 1 }];   // seek
  }
  const cards = [...document.querySelectorAll('.mode[data-mode]')];
  const stop = c => { (c.run || []).forEach(a => a.cancel()); c.run = null; c.classList.remove('go'); };
  const play = (c, times) => {
    if (c.run) { return; }
    c.classList.add('go');
    c.run = [...c.querySelectorAll('[data-m]')].map(g => g.animate(frames(g.dataset.m, +g.dataset.at), { duration: T, iterations: times }));
    if (times !== Infinity && c.run[0]) { c.run[0].finished.then(() => stop(c), () => {}); }
  };
  for (const c of cards) {
    const s = S[c.dataset.mode]; if (!s) { continue; }
    const d = document.createElement('div'); d.className = 'stage'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `<svg viewBox="0 0 240 92" width="240" height="92">${s()}</svg>`;
    c.prepend(d);
    c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !calm.matches) { play(c, Infinity); } });
    c.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { stop(c); } });
    c.addEventListener('click', () => { for (const o of cards) { if (o !== c) { stop(o); } } if (!c.run) { play(c, calm.matches ? 1 : 2); } });
  }
  if ('IntersectionObserver' in window) { const o = new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting) { stop(x.target); } })); cards.forEach(c => o.observe(c)); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cards.forEach(stop); } });
})();

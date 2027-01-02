// Desenhos do app: cada doce visto de cima, na forminha (como nas fotos da Eclipse), a caixinha montada e os itens do mercado.
import { normal } from './calc.js';

const n1 = (x) => Math.round(x * 10) / 10;
// Sorteio sempre igual para o mesmo doce, para o desenho não mudar a cada tela.
const sorteio = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
const pontos = (rnd, q, r, passo) => { const l = []; for (let t = 0; l.length < q && t < q * 14; t++) { const a = rnd() * 6.2832, d = Math.sqrt(rnd()) * r, x = 50 + Math.cos(a) * d, y = 50 + Math.sin(a) * d; if (l.every((p) => (p[0] - x) ** 2 + (p[1] - y) ** 2 > passo * passo)) l.push([x, y]); } return l; };
const PREGAS = (() => { let d = ''; for (let i = 0; i <= 88; i++) { const a = (i / 88) * 6.2832, r = 44.5 + Math.cos((i / 88) * 6.2832 * 22) * 2.8; d += `${i ? 'L' : 'M'}${n1(50 + Math.cos(a) * r)} ${n1(50 + Math.sin(a) * r)}`; } return d + 'Z'; })();
const LINHAS = (() => { let d = ''; for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.2832; d += `M${n1(50 + Math.cos(a) * 34)} ${n1(50 + Math.sin(a) * 34)}L${n1(50 + Math.cos(a) * 46)} ${n1(50 + Math.sin(a) * 46)}`; } return d; })();

// Mistura duas cores; claro e escuro saem daí, para cada desenho ter luz e sombra da própria cor.
const mix = (a, b, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
const claro = (c, k = 0.35) => mix(c, '#ffffff', k), escuro = (c, k = 0.28) => mix(c, '#2a1710', k);
const polar = (cx, cy, a, d) => `${n1(cx + Math.cos(a) * d)} ${n1(cy + Math.sin(a) * d)}`;
// Cobertura em poucos traços: um caminho por cor, com sombra embaixo e um fio de luz em cima.
const cobre = (r, pts, cores, risco, larg, luz = 0.35) => {
  const d = cores.map(() => ''); let tudo = '';
  pts.forEach((p) => { const t = risco(p, r); d[Math.floor(r() * cores.length)] += t; tudo += t; });
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${larg}"><path d="${tudo}" stroke="#000" opacity=".28" transform="translate(.7 1.3)"/>${d.map((x, i) => `<path d="${x}" stroke="${cores[i]}"/>`).join('')}<path d="${tudo}" stroke="#fff" stroke-width="${n1(larg * 0.28)}" opacity="${luz}" transform="translate(${n1(-larg * 0.2)} ${n1(-larg * 0.22)})"/></g>`;
};
const palito = (c) => ([x, y], r) => { const a = r() * 3.14; return `M${polar(x, y, a, c)}L${polar(x, y, a + 3.1416, c)}`; };
const ponto = ([x, y]) => `M${n1(x)} ${n1(y)}h.01`;
const lasca = (q, min, max, cores, passo, estica = 1) => (r) => { const d = cores.map(() => ''); let tudo = '';
  pontos(r, q, 31, passo).forEach(([x, y]) => { const g = r() * 6.28, n = 5 + Math.floor(r() * 2); let t = ''; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, d0 = min + r() * (max - min), px = Math.cos(a) * d0 * estica, py = Math.sin(a) * d0; t += `${i ? 'L' : 'M'}${n1(x + px * Math.cos(g) - py * Math.sin(g))} ${n1(y + px * Math.sin(g) + py * Math.cos(g))}`; } t += 'Z'; d[Math.floor(r() * cores.length)] += t; tudo += t; });
  return `<path d="${tudo}" fill="#000" opacity=".28" transform="translate(.8 1.4)"/>${d.map((x, i) => `<path d="${x}" fill="${cores[i]}" stroke="${claro(cores[i], 0.28)}" stroke-width=".7" stroke-linejoin="round"/>`).join('')}`; };
// Rosa feita no bico de confeitar. c = [cor, luz, sombra]
const rosa = (cx, cy, R, c) => {
  let s = `<circle cx="${cx}" cy="${n1(cy + 2)}" r="${R}" fill="#000" opacity=".2"/><circle cx="${cx}" cy="${cy}" r="${n1(R * 0.94)}" fill="${c[2]}"/>`;
  [[1, 6], [0.76, 5], [0.52, 4], [0.3, 3]].forEach(([k, q], v) => { const d = R * k; for (let i = 0; i < q; i++) { const a = (i / q) * 6.2832 + v * 0.75, p = (x, y) => polar(cx, cy, a + x, d * y); s += `<path d="M${p(0, 0.5)}Q${p(0.3, 1.12)} ${p(0.85, 1)}Q${p(1.5, 0.98)} ${p(1.9, 0.5)}Q${p(1.1, 0.78)} ${p(0, 0.5)}Z" fill="${i % 2 ? c[1] : c[0]}" stroke="${c[2]}" stroke-width=".8" stroke-linejoin="round"/>`; } });
  return `${s}<circle cx="${cx}" cy="${cy}" r="${n1(R * 0.1)}" fill="${c[2]}"/>`;
};
const NUTELLA = ['#8A5233', '#A56A45', '#54301D'], CREME = ['#FBEBC6', '#FFF8E6', '#DDC08A'], CARAMELO = ['#F0A030', '#F9BC56', '#BC6F14'];

const T = {
  palitos: (r, c) => cobre(r, pontos(r, 120, 31.5, 4.3), c, palito(3.7), 3.2),
  raspas: (r, c) => cobre(r, pontos(r, 190, 32, 3.1), c, palito(1.7), 1.3, 0.12),
  lascas: (r, c) => lasca(62, 3.4, 5.6, c, 6.6)(r),
  graos: (r, c) => lasca(80, 2.8, 4.3, c, 5.7)(r),
  arroz: (r, c) => lasca(74, 2.5, 3.5, c, 6, 1.45)(r),
  bolinhas: (r, c) => cobre(r, pontos(r, 84, 31, 6), c, ponto, 6.8, 0.5),
  micangas: (r, c) => cobre(r, pontos(r, 230, 32, 3.5), c, ponto, 3.7, 0.55),
  confete: (r, c) => pontos(r, 24, 27.5, 9.6).map(([x, y], i) => { const a = n1(r() * 180), cor = c[i % c.length]; return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${a})"><ellipse cx=".5" cy="1" rx="7" ry="5.7" fill="#000" opacity=".25"/><ellipse rx="6.900" ry="5.600" fill="${cor}"/><ellipse cx="-1.800" cy="-1.700" rx="2.600" ry="1.300" fill="#fff" opacity=".55"/></g>`; }).join(''),
  coco: (r, c) => cobre(r, pontos(r, 120, 31.5, 4), c, palito(2.3), 1.3, 0),
  cocolasca: (r, c) => cobre(r, pontos(r, 92, 31.5, 4.8), c, palito(3.4), 2.300, 0.25),
  acucar: (r, c) => `<path d="${pontos(r, 130, 32, 3).map(ponto).join('')}" stroke="${c[0]}" stroke-width="1.300" stroke-linecap="round" opacity=".6"/>`,
  rosa: (r, c) => rosa(50, 49, 25, c),
  rosona: (r, c) => rosa(50, 49, 29, c),
  pedacos: (r, c) => pontos(r, 7, 14, 6).map(([x, y]) => `<rect x="${n1(x - 2)}" y="${n1(y - 1.5)}" width="4" height="3" rx="1" fill="${c[0]}" stroke="${escuro(c[0])}" stroke-width=".5" transform="rotate(${n1(r() * 180)} ${n1(x)} ${n1(y)})"/>`).join(''),
  raspalimao: () => '<g fill="none" stroke-linecap="round" stroke-width="2"><path d="M44 53c-3-4 2-7 4-3s5 2 4-3M50 57c4 1 8-3 5-6M52 44c0-5 6-6 7-2" stroke="#6FA02E"/><path d="M46 47c2-4 6-3 7 0M47 58c-3 0-4-2-3-4" stroke="#A3CB4B"/></g>',
  geleia: () => '<path d="M41 47c-1-7 8-10 13-7s8 8 5 13-10 6-14 4-4-5-4-10z" fill="#E8951C"/><path d="M44 45c1-3 5-4 8-3" stroke="#FFE1A0" stroke-width="2" stroke-linecap="round" fill="none"/><g fill="#33221A"><ellipse cx="47" cy="50" rx="2.300" ry="1.500"/><ellipse cx="54" cy="46" rx="2.300" ry="1.500" transform="rotate(40 54 46)"/><ellipse cx="53" cy="53" rx="2.300" ry="1.500" transform="rotate(-25 53 53)"/><ellipse cx="48" cy="44.500" rx="2" ry="1.300" transform="rotate(20 48 44)"/></g>',
  kitkat: () => '<g transform="translate(50 49) rotate(-9) scale(1.22) translate(-50 -49)"><path d="M36 41h28l4 18H32z" fill="#000" opacity=".25" transform="translate(0 2.500)"/><path d="M37 38h26l5 20H32z" fill="#8A4E2C"/><path d="M39.500 41.500h21l3.300 13H36.200z" fill="#E6CFAE"/><path d="M38.800 45h22.600M37.900 48.300h24.300M37 51.600h26" stroke="#A9794F" stroke-width="1.200"/><path d="M38.500 39.300h23" stroke="#C08258" stroke-width="1.500" stroke-linecap="round"/></g>',
  bolacha: () => { let t = ''; for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.2832; t += `M${polar(50, 50, a, 28.5)}L${polar(50, 50, a, 32)}`; } const f = [0, 45, 90, 135, 180, 225, 270, 315].map((g) => `<circle cx="50" cy="29.500" r="3.400" transform="rotate(${g} 50 50)"/>`).join(''); return `<circle cx="50" cy="50" r="33" fill="#3B2822"/><path d="${t}" stroke="#70554A" stroke-width="1.700"/><circle cx="50" cy="50" r="26.500" fill="#4A332B" stroke="#2A1B16" stroke-width="1.300"/><g fill="#6B4F44">${f}</g><ellipse cx="50" cy="50" rx="15.500" ry="9.500" fill="#3B2822" stroke="#7C6053" stroke-width="2"/><g fill="none" stroke="#8A6D60" stroke-width="2"><circle cx="41.500" cy="50" r="3"/><circle cx="58.500" cy="50" r="3"/><path d="M47.500 46.500v7M52.500 46.500v7" stroke-linecap="round"/></g>`; },
  metade: (r, c) => `<path d="M55 17.400C43 32 58 60 43 82.300A33 33 0 0 1 55 17.400z" fill="${c[0]}"/>`,
  sensacao: (r, c) => `<path d="M42 18c2 14 10 22 9 36-1 10-6 18-4 29 5 .500 10-.500 15-2.500-5-10-3-16 2-22 5-5 12-5 18-3 2-15-5-30-20-36-6-2.500-14-3-20-1.500z" fill="${c[0]}"/>`,
  ondas: (r, c) => `<g fill="none" stroke="${c[0]}" stroke-linecap="round"><path d="M32 29c13-6 21 2 15 12s-19 12-13 24c3 6 9 9 15 10" stroke-width="8.500"/><path d="M62 23c11 8 7 18 0 25s-2 17 9 15" stroke-width="7.500"/></g>`,
  uva: () => '<path d="M31 53c-2-12 9-19 21-18s21 9 19 20-13 17-23 15-16-8-17-17z" fill="#A9B92E"/><path d="M35 53c-1-9 7-14.500 17-13.500s16 7 14.500 15.500-10 12.500-18 11-12.500-6-13.500-13z" fill="#CBD458"/><path d="M40 55c6-7 14-8 22-5M43 60c6-3 11-4 17-3" stroke="#EDF1AE" stroke-width="1.800" stroke-linecap="round" fill="none"/><path d="M39 47c3-4 7-5 11-5" stroke="#fff" stroke-width="2.600" stroke-linecap="round" fill="none" opacity=".75"/>',
  tercos: (r, c) => `<path d="M50 50L33 21.700A33 33 0 0 1 82 42z" fill="${c[0]}"/><path d="M50 50L82 42A33 33 0 0 1 20 63.500z" fill="${c[1]}"/>`,
  po: (r, c) => `<path d="${pontos(r, 48, 15, 2.5).map(ponto).join('')}" stroke="${c[0]}" stroke-width="2.300" stroke-linecap="round"/>`,
  faixas: (r, c) => `<path d="M18 42C32 34 62 30 80 36A33 33 0 0 0 18 42z" fill="${c[0]}"/>${c[1] ? `<path d="M17.300 54C34 46 66 44 82.900 48A33 33 0 0 1 17.300 54z" fill="${c[1]}"/>` : ''}`,
  umacor: (r, c) => `<path d="M17.500 46C34 38 66 38 82.800 46A33 33 0 1 1 17.500 46z" fill="${c[0]}"/>`,
  especial: (r, c) => { const p = [0, 60, 120, 180, 240, 300].map((a) => `<circle cx="50" cy="29.5" r="10.8" transform="rotate(${a} 50 50)"/>`).join(''); return `<g fill="#000" opacity=".16" transform="translate(0 2.500)">${p}</g><g fill="${c[0]}">${p}<circle cx="50" cy="50" r="16"/></g><circle cx="50" cy="50" r="8" fill="${c[1]}"/><path d="M43 27a8 8 0 0 1 7-5" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/>`; },
  arte: (r, c) => `<circle cx="50" cy="51.500" r="22" fill="#000" opacity=".25"/><circle cx="50" cy="50" r="22" fill="#fff"/><circle cx="50" cy="50" r="19" fill="none" stroke="${c[0]}" stroke-width="2.400" stroke-dasharray="4 3"/><path d="M50 35l4.600 9.800 10.600 1.300-7.800 7.300 2 10.600L50 58.800 40.600 64l2-10.600-7.800-7.300 10.600-1.300z" fill="${c[1]}"/>`,
  carimbo: (r, c) => `<g fill="none" stroke="${c[0]}" stroke-linejoin="round" stroke-linecap="round"><path d="M50 67C36 57 33 48 36 42c3-6 11-6 14 1 3-7 11-7 14-1 3 6 0 15-14 25z" stroke="${c[1]}" stroke-width="6" opacity=".45"/><path d="M50 67C36 57 33 48 36 42c3-6 11-6 14 1 3-7 11-7 14-1 3 6 0 15-14 25z" stroke-width="3"/><path d="M43 48.500c2.500-3 4.500-3 7 0s4.500 3 7 0M45 55c2-2 3.300-2 5 0s3 2 5 0" stroke-width="2.200"/></g>`,
  pisca: () => '<path d="M21 42c12 14 20-16 30 2s16 14 27-4M26 62c14-10 26 12 48-4" fill="none" stroke="#4A2A1C" stroke-width="2.200" stroke-linecap="round"/><g stroke="#000" stroke-opacity=".15"><ellipse cx="29" cy="47" rx="4.300" ry="6" fill="#58A84B"/><ellipse cx="46" cy="37" rx="6" ry="4.300" fill="#E2453C"/><ellipse cx="62" cy="51" rx="4.300" ry="6" fill="#3F9BE0"/><ellipse cx="73" cy="44" rx="4.300" ry="6" fill="#F2B63C"/><ellipse cx="38" cy="61" rx="6" ry="4.300" fill="#F2B63C"/><ellipse cx="58" cy="65" rx="4.300" ry="6" fill="#58A84B"/></g>',
  flor: (r, c) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="37" rx="8" ry="11" fill="${c[0]}" transform="rotate(${a} 50 50)"/>`).join('') + `<circle cx="50" cy="50" r="6.5" fill="${c[1]}"/>`,
};
const MARROM = ['#B96D40', '#CB834F', '#9F5A34'], BRANCA = '#F8E9C8', CACAU = '#6E4232';
// [quem casa com o nome, cor da massa, camadas]. Montados pelas fotos do catálogo da Eclipse.
const ESTILOS = [
  [/pisca/, '#FBF3E4', [['pisca', []]]],
  [/ninho.*nutella/, '#F6DFB2', [['acucar', ['#fff']], ['rosona', NUTELLA]]],
  [/morang.*nutella/, '#EC8FA0', [['acucar', ['#fff']], ['rosa', NUTELLA]]],
  [/ninho colorido 2/, BRANCA, [['faixas', ['#8FBEE8', '#EE8FA6']], ['acucar', ['#fff']]]],
  [/ninho colorido/, BRANCA, [['umacor', ['#EE8FA6']], ['acucar', ['#fff']]]],
  [/coco queimado/, '#9A5A26', [['cocolasca', ['#D0893F', '#B8702C', '#E3A65C']], ['rosa', CARAMELO]]],
  [/tradicional|granulado$/, '#5E321D', [['palitos', MARROM]]],
  [/beijinho/, '#F6DFA8', [['coco', ['#fff', '#FFFDF6', '#FFF6E2']]]],
  [/prestigio/, '#4A2A1C', [['cocolasca', ['#D8C0B2', '#C2A796', '#EBDDD3']]]],
  [/amendoim|pacoca/, '#C9964F', [['graos', ['#F6DDA6', '#EBC787', '#FBEBC4']]]],
  [/meio amargo|70/, '#6A3D22', [['raspas', ['#8A5733', '#754526', '#A06C44', '#5E3520']]]],
  [/uva/, '#F8F2E4', [['acucar', ['#fff']], ['uva', []]]],
  [/kit ?kat/, '#8F4A18', [['bolinhas', ['#CD7A33', '#DB8B43', '#BD6A27']], ['kitkat', []]]],
  [/split|banana/, '#3C1F13', [['lascas', ['#85503A', '#9A6148', '#73422F']]]],
  [/4 leites|quatro leites/, '#F6E3B8', [['rosona', CREME]]],
  [/casadinho/, '#F7E6BC', [['metade', [CACAU]], ['acucar', ['#fff']]]],
  [/sensacao/, '#EC93A3', [['sensacao', ['#63404A']], ['acucar', ['#fff']]]],
  [/chocoball/, '#3A1E14', [['bolinhas', ['#5A3020', '#F6ECDC', '#6B3A28', '#F6ECDC']]]],
  [/micanga/, '#4F2B1C', [['micangas', ['#8A5138', '#7A452F', '#9C6147']]]],
  [/confete|m&m/, '#5A3422', [['confete', ['#F0882C', '#E5532B', '#58B33A', '#35A7DC', '#F4CF2C', '#A57AD0']]]],
  [/oreo|cookies/, '#3B2822', [['bolacha', []]]],
  [/caju|castanha|nozes/, '#A87232', [['graos', ['#E9BF74', '#D9A653', '#F4D79B']], ['rosa', NUTELLA], ['pedacos', ['#F4D79B']]]],
  [/maracuja/, '#F3DDB2', [['acucar', ['#fff']], ['rosa', CREME], ['geleia', []]]],
  [/limao/, '#F3DFB6', [['acucar', ['#fff']], ['rosa', CREME], ['raspalimao', []]]],
  [/churros/, '#EBC79A', [['acucar', ['#fff']], ['rosona', CARAMELO]]],
  [/napolitano/, '#E27C92', [['tercos', ['#FBF0D8', '#5F3A35']], ['acucar', ['#fff']]]],
  [/stikadinho/, '#2E170E', [['palitos', ['#54301F', '#643B28', '#472618']], ['po', ['#E2557A']]]],
  [/lua de mel/, '#F8E8C4', [['metade', [CACAU]], ['acucar', ['#fff']], ['rosa', NUTELLA]]],
  [/tie dye/, '#F0A3B4', [['ondas', ['#FBF4E0']], ['acucar', ['#fff']]]],
  [/leite em po|leite ninho|^ninho/, '#F5D9A8', [['acucar', ['#FFF3DA']]]],
  [/moranguinho|morango|bicho/, '#DF3B33', [['acucar', ['#FFD9CC']]]],
  [/branco/, '#D5C5AC', [['arroz', ['#FFFFFF', '#FBF6EC', '#F4EADA']]]],
  [/formato|especial/, '#DCC3A2', [['especial', ['#F2A3B4', '#F6CE5B']]]],
  [/^arte|aplique|topper|papel de arroz/, '#5E321D', [['palitos', MARROM], ['arte', ['#7FB6E6', '#F2B63C']]]],
  [/carimbo/, '#F8E2B6', [['carimbo', ['#9C5A1F', '#D99A4E']]]],
  [/ejetor/, '#F9EEDD', [['flor', ['#EE9AB0', '#D6B47C']]]],
  [/doce de leite|caramelo/, '#DDA661', [['acucar', ['#FFE9C6']], ['rosa', CARAMELO]]],
  [/pistache/, '#9DB463', [['graos', ['#8CA653', '#B9CB85', '#DCE6B4']]]],
  [/cafe|capuccino/, '#7A5238', [['acucar', ['#E8D3BB']]]],
];
const cache = new Map();
const uri = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`;
export const hexOk = (c) => /^#[0-9a-f]{6}$/i.test(c || '');

// Luz de cima e sombra na borda, para o doce parecer redondo.
const LUZ = '<defs><radialGradient id="luz" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".68" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1208" stop-opacity=".34"/></radialGradient></defs>';

function svgDoce(nome, forma, x = 0, y = 0, k = 1) {
  const n = normal(nome); const r = sorteio(n || 'doce');
  const e = ESTILOS.find(([re]) => re.test(n)) || [null, ['#C98F6B', '#E9C9A2', '#E6A0A8', '#A8734D', '#D9B777'][Math.floor(r() * 5)], [['acucar', ['#fff']]]];
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="${PREGAS}" fill="${forma}"/><path d="${LINHAS}" stroke="#000" stroke-opacity=".13" stroke-width="1.6"/><circle cx="50" cy="51.500" r="34" fill="#000" opacity=".18"/><circle cx="50" cy="50" r="33" fill="${e[1]}"/>${e[2].map(([t, c]) => T[t](r, c)).join('')}<circle cx="50" cy="50" r="34" fill="url(#luz)"/></g>`;
}
const FORMA = '#E9D3B8';
export function doceSrc(nome, forma = FORMA) {
  const f = hexOk(forma) ? forma : FORMA; const k = `d|${normal(nome)}|${f}`;
  if (!cache.has(k)) cache.set(k, uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${LUZ}${svgDoce(nome, f)}</svg>`));
  return cache.get(k);
}
export const doce = (nome, cls = '', forma) => `<img class="doce ${cls}" src="${doceSrc(nome, forma)}" alt="" loading="lazy" decoding="async">`;

const GRADE = { 2: [2, 1], 4: [2, 2], 6: [3, 2], 8: [4, 2], 9: [3, 3], 12: [4, 3], 16: [4, 4], 20: [5, 4], 25: [5, 5] };
// Caixinha vista de cima. nomes = um por doce; posição sem nome fica vazia.
export function caixaSrc(un, nomes = [], forma = FORMA, tampa = '#A8564B') {
  const [c, l] = GRADE[un] || (() => { const c = Math.ceil(Math.sqrt(un)); return [c, Math.ceil(un / c)]; })();
  const k = `c|${un}|${nomes.map(normal).join(',')}|${forma}|${tampa}`;
  if (!cache.has(k)) {
    let s = `<rect width="${c * 50 + 12}" height="${l * 50 + 12}" rx="9" fill="${tampa}"/><rect x="4" y="4" width="${c * 50 + 4}" height="${l * 50 + 4}" rx="6" fill="#fff" opacity=".18"/>`;
    for (let i = 0; i < un; i++) { const x = 6 + (i % c) * 50, y = 6 + Math.floor(i / c) * 50; s += nomes[i] ? svgDoce(nomes[i], hexOk(forma) ? forma : FORMA, x + 1, y + 1, 0.48) : `<circle cx="${x + 25}" cy="${y + 25}" r="17" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="4 4"/>`; }
    cache.set(k, uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c * 50 + 12} ${l * 50 + 12}">${LUZ}${s}</svg>`));
  }
  return cache.get(k);
}
// Bandeja da encomenda: fileiras de doces na proporção dos sabores pedidos, com a forminha nas cores da festa.
export function bandejaSrc(linhas, cores = [], colunas = 7, fileiras = 2) {
  const tot = linhas.reduce((a, l) => a + l.qtd, 0); const vagas = colunas * fileiras;
  if (!tot) return '';
  const fs = cores.filter(hexOk); const lista = [];
  const ord = [...linhas].sort((a, b) => b.qtd - a.qtd).slice(0, vagas);
  ord.forEach((l) => { const q = Math.max(1, Math.round((l.qtd / tot) * vagas)); for (let i = 0; i < q; i++) lista.push(l.nome); });
  while (lista.length < vagas) lista.push(ord[0].nome); lista.length = vagas;
  const k = `b|${lista.map(normal).join(',')}|${fs}|${colunas}`;
  if (!cache.has(k)) cache.set(k, uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${colunas * 50 + (fileiras > 1 ? 25 : 0)} ${fileiras * 45 + 6}">${LUZ}${lista.map((nm, i) => { const f = Math.floor(i / colunas); return svgDoce(nm, fs.length ? fs[(i + f) % fs.length] : FORMA, (i % colunas) * 50 + (f % 2 ? 25 : 0), f * 45, 0.5); }).join('')}</svg>`));
  return cache.get(k);
}

/* ---------- Itens do mercado ---------- */
// Cores dos itens de festa (forminhas, fitas, açúcares). O nome mais comprido que casar vale: "azul claro" antes de "azul".
export const CORES_ITEM = {
  'marrom escuro': '#4B2A1B', 'marrom mistura': '#A8744C', 'marrom': '#7A4A2E', 'bege': '#E3CDAA', 'branco': '#FFFFFF', 'preto': '#2B2B2B', 'cinza': '#A9ADB3', 'dourado': '#D4AF37', 'prata': '#C9CDD2',
  'vermelho': '#D3362F', 'laranja escuro': '#E0661C', 'laranja': '#F4933A', 'amarelo claro': '#FBE784', 'amarelo pastel': '#FBF0B4', 'amarelo': '#F7CC2E',
  'verde musgo': '#5D6B35', 'verde pastel': '#C3E6C8', 'verde água': '#8ED8C8', 'verde claro': '#9CD77C', 'verde escuro': '#1F6B43', 'verde': '#4FA35B',
  'azul claro': '#A5D3F3', 'azul escuro': '#23407E', 'azul': '#4583D2', 'lilás': '#C9AAE8', 'roxo': '#7F4DB3',
  'rosa pastel': '#FBD7DF', 'rosa claro': '#F8BCCB', 'rosa escuro': '#CF4373', 'rosa neon': '#FF3FA4', 'pink': '#EA3D86', 'rosa': '#EE8FAC',
};
const NOMES_COR = Object.keys(CORES_ITEM).map((k) => [normal(k), CORES_ITEM[k]]).sort((a, b) => b[0].length - a[0].length);
export const corDoNome = (nome) => { const n = normal(nome).replace(/[-_]+/g, ' '); return (NOMES_COR.find(([c]) => n.includes(c)) || ['', ''])[1]; };

const copo = (c, num, dupla) => { // forminha de papel plissado, de lado, com o número
  const e = escuro(c, 0.22), l = claro(c, 0.3), boca = (y, w, cor) => { let d = ''; for (let i = 0; i <= 12; i++) d += `${i ? 'L' : 'M'}${n1(24 - w + (i * w) / 6)} ${n1(y + (i % 2 ? -2.6 : 0))}`; return `<path d="${d}L${24 + w - 6.5} 40.500a3 3 0 0 1-3 2H${24 - w + 9.5}a3 3 0 0 1-3-2z" fill="${cor}" stroke="${e}" stroke-width="1.100" stroke-linejoin="round"/>`; };
  const pregas = (y, w) => [-5, -3, -1, 1, 3, 5].map((i) => `M${n1(24 + (i * w) / 6)} ${y}L${n1(24 + (i * (w - 6.5)) / 6)} 42`).join('');
  return `<ellipse cx="24" cy="43" rx="14" ry="2" fill="#000" opacity=".1"/>${dupla ? boca(9.5, 15.5, mix(c, '#ffffff', 0.55)) : ''}<ellipse cx="24" cy="${dupla ? 16.5 : 15}" rx="17.500" ry="3.500" fill="${escuro(c, 0.4)}"/>${boca(dupla ? 17.5 : 16, 19, c)}<path d="${pregas(dupla ? 16 : 14.5, 19)}" stroke="${l}" stroke-width="2.200" opacity=".75"/><path d="${pregas(dupla ? 16 : 14.5, 19)}" stroke="${e}" stroke-width=".8" transform="translate(1.500 0)"/>${num ? `<circle cx="37" cy="37" r="8.300" fill="#FFFDF9" stroke="${e}" stroke-width="1.300"/><text x="37" y="41.200" text-anchor="middle" font-size="12" font-weight="700" font-family="Outfit, Arial, sans-serif" fill="#4A2A1C">${num}</text>` : ''}`;
};
const rolo = (c, w) => { // rolo de fita de cetim deitado; w = largura da fita
  const x = 24 - w / 2, e = escuro(c, 0.24), l = claro(c, 0.45);
  return `<ellipse cx="24" cy="42" rx="${w / 2 + 9}" ry="2" fill="#000" opacity=".1"/><path d="M${x + w} 27c5 3 1 9 5 14h-${w}c-4-5 0-11-5-14z" fill="${e}"/><path d="M${x} 7h${w}c4.500 0 8 6.500 8 14.500S${x + w + 4.5} 36 ${x + w} 36H${x}z" fill="${c}" stroke="${e}" stroke-width="1"/><path d="M${x + 3} 11.500h${w}M${x + 5} 15h${w}" stroke="${l}" stroke-width="2" stroke-linecap="round" opacity=".8"/><path d="M${x + 4} 31h${w}" stroke="${e}" stroke-width="1.300" stroke-linecap="round" opacity=".6"/><ellipse cx="${x}" cy="21.500" rx="8" ry="14.500" fill="${claro(c, 0.18)}" stroke="${e}" stroke-width="1"/><ellipse cx="${x}" cy="21.500" rx="5.600" ry="10.500" fill="none" stroke="${e}" stroke-width=".8" opacity=".55"/><ellipse cx="${x}" cy="21.500" rx="3.200" ry="6" fill="#F4E7D3" stroke="#B99B6B" stroke-width="1.200"/><ellipse cx="${x}" cy="21.500" rx="1.300" ry="2.700" fill="#7A5B36"/>`;
};
// Tigela com um montinho do confeito dentro.
const tigela = (base, miolo, cor = '#F1DEB9') => `<ellipse cx="24" cy="42.500" rx="12" ry="1.800" fill="#000" opacity=".1"/><path d="M7.500 25C9 12 17 8 24 8s15 4 16.500 17z" fill="${base}"/>${miolo}<path d="M6 24h36c0 10-7 18-14 18h-8C13 42 6 34 6 24z" fill="${cor}"/><path d="M6 24h36l-.300 3H6.300z" fill="#000" opacity=".12"/><path d="M12 31c1 4 4 7 7 8" stroke="#fff" stroke-width="2.200" stroke-linecap="round" fill="none" opacity=".6"/>`;
const LUGAR = [[12, 21], [17, 15], [22, 20], [24, 11.5], [29, 16], [34, 20.5], [27, 22], [32, 13.5], [18, 21.5], [14.5, 17.5], [37, 22.5], [21, 14], [34.5, 16.5], [25.5, 17]];
const montinho = (cores, t) => LUGAR.map(([x, y], i) => t(x, y, cores[i % cores.length], i)).join('');
const mPalito = (cores) => montinho(cores, (x, y, c, i) => `<rect x="${x - 3.6}" y="${y - 1.2}" width="7.200" height="2.400" rx="1.200" fill="${c}" transform="rotate(${(i * 53) % 180} ${x} ${y})"/>`);
const mLasca = (cores) => montinho(cores, (x, y, c, i) => `<path d="M${x - 3} ${y - 1}l2.500-2 3.300 1 .7 2.800-2.500 2-3.300-.700z" fill="${c}" stroke="${claro(c, 0.3)}" stroke-width=".5" transform="rotate(${(i * 47) % 180} ${x} ${y})"/>`);
const mBola = (cores, r) => montinho(cores, (x, y, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${n1(r * 0.28)}" fill="#fff" opacity=".6"/>`);
const saco = (c, desenho, topo = escuro(c)) => `<path d="M11 9h26l1.500 4-1 27a2.500 2.500 0 0 1-2.500 2.300H13A2.500 2.500 0 0 1 10.500 40l-1-27z" fill="${c}"/><path d="M11 9h26l1.500 4h-29z" fill="${topo}"/><path d="M12.500 17l.600 21" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".45"/>${desenho}`;
const frasco = (tampa, rotulo, corpo) => `<rect x="10.500" y="15" width="27" height="27" rx="6" fill="${corpo}"/><rect x="10" y="7" width="28" height="9" rx="3" fill="${tampa}"/><path d="M14 9.500v4M19 9.500v4M24 9.500v4M29 9.500v4M34 9.500v4" stroke="#000" stroke-width="1" opacity=".14"/><rect x="10.500" y="21" width="27" height="14" fill="${rotulo}"/>`;

const P = {
  lata: '<rect x="11" y="9" width="26" height="32" rx="4" fill="#C9CDD2"/><rect x="11" y="15" width="26" height="20" fill="#F7F3EC"/><path d="M11 15h26v5H11z" fill="#3E74B8"/><path d="M24 21c-3 4-4.500 5.500-4.500 7.800a4.500 4.500 0 0 0 9 0c0-2.300-1.500-3.800-4.500-7.800z" fill="#F3E0B0" stroke="#D9B765" stroke-width="1"/><ellipse cx="24" cy="10" rx="13" ry="3.500" fill="#E3E6EA"/><ellipse cx="24" cy="10" rx="9.500" ry="2.200" fill="none" stroke="#B4BAC1" stroke-width="1"/>',
  caixinha: '<path d="M13 14l4-6h14l4 6v28H13z" fill="#F7F3EC"/><path d="M13 14l4-6h14l4 6z" fill="#DCE6F0"/><path d="M19 8h10v3H19z" fill="#9DB6CF"/><path d="M13 23h22v19H13z" fill="#4F8FCB"/><path d="M13 27c5-6 8 2 12-2s6-3 10-1v-3H13z" fill="#F7F3EC"/><path d="M18 35c3-4 9-4 12 0-2 3-10 3-12 0z" fill="#fff"/><path d="M33 15v26" stroke="#000" stroke-width="2.500" opacity=".06"/>',
  leitepo: `${frasco('#C99425', '#FFF8E4', '#F3C64A')}<path d="M16 33q8-13 16 0z" fill="#F4E2B6" stroke="#E0C588" stroke-width="1"/>`,
  leitepo2: `${frasco('#9E2B26', '#FFF8E4', '#D6453C')}<path d="M16 33q8-13 16 0z" fill="#F4E2B6" stroke="#E0C588" stroke-width="1"/>`,
  pacote: '<path d="M12 10h24l2 5-1.500 25h-25L10 15z" fill="#7B4A2E"/><path d="M12 10h24l2 5H10z" fill="#5A3422"/><rect x="15" y="20" width="18" height="12" rx="3" fill="#F1DEB9"/><circle cx="24" cy="26" r="3.500" fill="#7B4A2E"/>',
  cacau: saco('#6B3A24', '<path d="M15 21h18v15H15z" fill="#F4E4C8"/><path d="M24 23c5 1 7 4.500 6 8-4 2-9 1-11-2 0-3 2-5.500 5-6z" fill="#9C5530"/><path d="M20.500 30c3-1 6-3 8-5M22 26.500l2 4M25 25l2 4" stroke="#F4E4C8" stroke-width="1"/>'),
  coco: '<circle cx="24" cy="25" r="16" fill="#6B4630"/><path d="M9 22a16 16 0 0 1 30 0 15 7 0 0 1-30 0z" fill="#fff"/><ellipse cx="24" cy="21.500" rx="11" ry="4.500" fill="#EDE4D6"/>',
  cocoralado: tigela('#F3EDE2', `<g stroke-width="1.700" stroke-linecap="round">${montinho(['#FFFFFF', '#FFFFFF', '#E4D9C6'], (x, y, c, i) => `<path d="M${x - 3} ${y}q3-2.500 6 0" stroke="${c}" fill="none" transform="rotate(${(i * 61) % 180} ${x} ${y})"/>`)}</g>`, '#7A5238'),
  garrafa: '<path d="M20 6h8v7l4 6v21a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V19l4-6z" fill="#F7F1E6"/><rect x="19" y="4" width="10" height="5" rx="1.500" fill="#6B4630"/><rect x="16" y="22" width="16" height="14" fill="#5FA25A"/><circle cx="24" cy="29" r="4.800" fill="#6B4630"/><path d="M19.700 28a4.800 4.800 0 0 1 8.600 0 4.300 2 0 0 1-8.600 0z" fill="#fff"/>',
  morango: '<path d="M24 42C13 35 9 26 12 20c3-5 9-4 12-2 3-2 9-3 12 2 3 6-1 15-12 22z" fill="#E2495B"/><path d="M24 19l-8-5 6 0-1-6 3 4 3-4-1 6 6 0z" fill="#59A65B"/><g fill="#FFE3A8"><circle cx="18" cy="25" r="1.200"/><circle cx="24" cy="27" r="1.200"/><circle cx="30" cy="25" r="1.200"/><circle cx="21" cy="32" r="1.200"/><circle cx="27" cy="33" r="1.200"/></g>',
  pomorango: saco('#F08BA4', '<path d="M18 27h12l-6 13z" fill="#D9A15C"/><path d="M20 30l6 6M28 30l-6 6" stroke="#A9733A" stroke-width=".9"/><path d="M17.500 27a6.500 6.500 0 0 1 13 0c0 1.600-2 2-3 1-1 1.500-3 1.500-3.500 0-1 1.500-3 1-3.500 0-1 1-3 .600-3-1z" fill="#FFE1E7"/><circle cx="24" cy="19.500" r="2.200" fill="#D3362F"/>'),
  uva: '<path d="M24 12c0-4 3-6 6-6" stroke="#6B4630" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M28 9c3-3 7-2 9 1-3 2-7 2-9-1z" fill="#59A65B"/><g fill="#A9C23F"><circle cx="16" cy="18" r="5.500"/><circle cx="25" cy="17" r="5.500"/><circle cx="33" cy="19" r="5.500"/><circle cx="20" cy="26" r="5.500"/><circle cx="29" cy="27" r="5.500"/><circle cx="24" cy="35" r="5.500"/></g><g fill="#E6EFA6"><circle cx="14.500" cy="16.500" r="1.600"/><circle cx="23.500" cy="15.500" r="1.600"/><circle cx="31.500" cy="17.500" r="1.600"/><circle cx="18.500" cy="24.500" r="1.600"/><circle cx="27.500" cy="25.500" r="1.600"/></g>',
  maracuja: '<circle cx="24" cy="24" r="17" fill="#E9B23A"/><circle cx="24" cy="24" r="13" fill="#FFF1C9"/><circle cx="24" cy="24" r="10.500" fill="#F3C64A"/><g fill="#3A2A1C"><ellipse cx="20" cy="20" rx="2" ry="1.300"/><ellipse cx="28" cy="20" rx="2" ry="1.300"/><ellipse cx="24" cy="25" rx="2" ry="1.300"/><ellipse cx="19" cy="28" rx="2" ry="1.300"/><ellipse cx="29" cy="28" rx="2" ry="1.300"/></g>',
  limao: '<circle cx="24" cy="24" r="17" fill="#8DBB4C"/><circle cx="24" cy="24" r="13.500" fill="#EEF6CF"/><path d="M24 12v24M12 24h24M15.500 15.500l17 17M32.500 15.500l-17 17" stroke="#8DBB4C" stroke-width="1.800"/>',
  siciliano: '<path d="M7 20C9 11 19 7 27 10c3 1 5 0 7 1s1 3 2 6c3 9-4 18-14 18S5 29 7 20z" fill="#F7CF35"/><path d="M12 19c1-4 5-6 9-6" stroke="#FFF2B0" stroke-width="2.600" stroke-linecap="round" fill="none"/><circle cx="32" cy="32" r="11.500" fill="#F2BE1E"/><circle cx="32" cy="32" r="9.500" fill="#FFF9DC"/><circle cx="32" cy="32" r="7.800" fill="#FBE372"/><path d="M32 24.200v15.600M24.200 32h15.600M26.500 26.500l11 11M37.500 26.500l-11 11" stroke="#FFF9DC" stroke-width="1.500"/>',
  biscoito: '<ellipse cx="24" cy="29" rx="17" ry="13" fill="#352B28"/><ellipse cx="24" cy="26.500" rx="17" ry="13.500" fill="#fff"/><circle cx="24" cy="21" r="16.500" fill="#463A35"/><circle cx="24" cy="21" r="13" fill="none" stroke="#8A776F" stroke-width="2" stroke-dasharray="3 2.500"/><path d="M24 13l2.300 5.300 5.700.500-4.300 3.800 1.300 5.600-5-3-5 3 1.300-5.600-4.300-3.800 5.700-.500z" fill="#A08D85"/>',
  minioreo: '<path d="M12 17h24l-2.500 22a3 3 0 0 1-3 2.500h-13a3 3 0 0 1-3-2.500z" fill="#3F7FC4"/><path d="M13 26h22l-1 8H14z" fill="#fff"/><g fill="#2F2725"><circle cx="19.500" cy="30" r="2.600"/><circle cx="28.500" cy="30" r="2.600"/></g><g stroke="#fff" stroke-width="1.300"><circle cx="15.500" cy="14" r="5.200" fill="#2F2725"/><circle cx="32.500" cy="14" r="5.200" fill="#2F2725"/><circle cx="24" cy="10.500" r="5.600" fill="#3A302D"/></g><g fill="none" stroke="#7B6A64" stroke-width="1.200" stroke-dasharray="1.800 1.500"><circle cx="15.500" cy="14" r="2.600"/><circle cx="32.500" cy="14" r="2.600"/><circle cx="24" cy="10.500" r="2.900"/></g><path d="M11 17h26v3H11z" fill="#2C639F"/>',
  kitkat: '<g transform="rotate(-14 24 24)"><path d="M6 15h36v19H6z" fill="#5A3019"/><path d="M8 13.500h33v4H8zM8 18.300h33v4H8zM8 23.100h33v4H8zM8 27.900h33v4H8z" fill="#8F5631"/><path d="M9 14.300h31M9 19.100h31M9 23.900h31M9 28.700h31" stroke="#B87F55" stroke-width="1" stroke-linecap="round"/><path d="M5 12h20l2.500 2.500-2 2.500 2 2.500-2 2.500 2 2.500-2 2.500 2 2.500-2 2.500 1 1.500H5z" fill="#D3302B"/><ellipse cx="14.500" cy="23" rx="7" ry="4.600" fill="none" stroke="#fff" stroke-width="1.700"/></g>',
  leitepofino: '<path d="M33 13.500l10-4.500" stroke="#9F7F4C" stroke-width="3.600" stroke-linecap="round"/><path d="M7 14h27a13.500 12 0 0 1-27 0z" fill="#DCE3EA"/><path d="M11 18.500h19M14 22.500h13M14.500 15v8M20.500 15v10.500M26.500 15v8" stroke="#A9B6C2" stroke-width="1.200"/><rect x="5" y="11.500" width="31" height="4" rx="2" fill="#8C9AA8"/><g fill="#E9D7AC"><circle cx="16" cy="29" r="1.200"/><circle cx="20.500" cy="28.500" r="1.200"/><circle cx="25" cy="29.500" r="1.200"/><circle cx="18" cy="32.500" r="1.200"/><circle cx="23" cy="32.500" r="1.200"/></g><path d="M6 42q14.500-13 29 0z" fill="#F6E7BF"/><path d="M12 42q8.500-7 17 0z" fill="#E9D7AC"/>',
  amendoim: '<path d="M17 7c7-1 10 4 9 9-1 4 2 6 5 9 5 6 3 16-6 17-8 1-12-5-10-12 1-4-2-6-4-9-4-6-1-13 6-14z" fill="#D9A866"/><path d="M16 13l4 3M21 11l-3 7M22 28l5 4M27 27l-4 8" stroke="#A8733C" stroke-width="1.800" stroke-linecap="round"/>',
  amendoimtri: tigela('#D9AE68', mLasca(['#F6DDA6', '#EBC787', '#FBEBC4']), '#B5763C'),
  pacoca: '<ellipse cx="24" cy="39.500" rx="14" ry="3" fill="#000" opacity=".1"/><path d="M11 15v20c0 3 6 5.500 13 5.500S37 38 37 35V15z" fill="#D39B55"/><ellipse cx="24" cy="15" rx="13" ry="5.500" fill="#EBBE7E"/><g fill="#A8733C"><circle cx="18" cy="14" r="1"/><circle cx="25" cy="17" r="1.100"/><circle cx="29" cy="13.500" r="1"/><circle cx="22" cy="12" r=".8"/><circle cx="15" cy="25" r="1.100"/><circle cx="21" cy="31" r="1.200"/><circle cx="28" cy="26" r="1"/><circle cx="33" cy="32" r="1.100"/><circle cx="26" cy="36" r=".9"/></g><path d="M14 20v13" stroke="#F6D9A8" stroke-width="2" stroke-linecap="round" opacity=".7"/>',
  castanha: '<g stroke="#B98448" stroke-width="1.200"><path d="M8 27c-2-8 4-14 11-13 5 1 5 6 1 8s-3 6-2 9-7 4-10-4z" fill="#F1D6A5"/><path d="M23 38c-4-7 0-15 7-17 5-1 8 4 4 7s-2 6 0 9-7 7-11 1z" fill="#E6C084"/><path d="M27 15c1-6 8-9 13-5 4 3 2 8-2 7s-6 0-7 3-5 0-4-5z" fill="#F6E0B6"/></g>',
  granulado: tigela('#7A4227', mPalito(['#C07A4B', '#A9623A', '#8F4F2D'])),
  granuladoescuro: tigela('#2E170E', mPalito(['#5D3523', '#472618', '#6F4330'])),
  granuladobranco: tigela('#DCCDB4', mPalito(['#FFFFFF', '#FBF4E6', '#F1E5CF']), '#C98D94'),
  split: tigela('#3C1F13', mLasca(['#7A4833', '#8E563F', '#663828'])),
  splitbranco: tigela('#D8C8AC', mLasca(['#FFFFFF', '#FBF4E6', '#F1E5CF']), '#C98D94'),
  chocoball: tigela('#3A1E14', mBola(['#5A3020', '#F6ECDC', '#6B3A28'], 3)),
  chocoballpreto: tigela('#22110A', mBola(['#4A2818', '#3A1E14', '#5A3424'], 3)),
  micanga: tigela('#4F2B1C', mBola(['#8A5138', '#7A452F', '#9C6147'], 2)),
  confete: tigela('#8A5A3B', mBola(['#F0882C', '#58B33A', '#35A7DC', '#F4CF2C', '#E5532B', '#A57AD0'], 3.7)),
  manteiga: '<path d="M7 26l6-10h28l-4 10z" fill="#FBE59A"/><path d="M7 26h30v10H7z" fill="#F3CF5B"/><path d="M37 26l4-10v10l-4 10z" fill="#D9AE35"/>',
  pastaamericana: '<ellipse cx="24" cy="38" rx="17" ry="3.500" fill="#000" opacity=".1"/><path d="M8 33c-2-7 4-12 10-12 3-5 12-6 16-1 6 1 9 8 6 13-2 5-29 6-32 0z" fill="#FBF3EA"/><path d="M14 30c5 2 9 0 11-4M28 31c4 0 7-2 8-5" stroke="#E3D3C2" stroke-width="1.800" stroke-linecap="round" fill="none"/><g transform="rotate(-20 24 12)"><rect x="10" y="8.500" width="28" height="7" rx="3.500" fill="#C98D5A"/><path d="M5 12h5M38 12h5" stroke="#9A6236" stroke-width="3.400" stroke-linecap="round"/><path d="M13 10.500h22" stroke="#E9BE93" stroke-width="1.400" stroke-linecap="round"/></g>',
  pote: '<rect x="12" y="15" width="24" height="26" rx="5" fill="#7B4A2E"/><rect x="11" y="8" width="26" height="8" rx="2.500" fill="#F7F1E8"/><rect x="12" y="23" width="24" height="10" fill="#F7F1E8"/><path d="M17 28h14" stroke="#CC4B3F" stroke-width="3" stroke-linecap="round"/>',
  avela: `${frasco('#E4D9C9', '#FBF7F0', '#5A2F1B')}<path d="M15 31.500c0-3.500 3-5 5.500-5s5 1.500 5 4.500c0 2-10.500 2.500-10.500.500z" fill="#6B3A22"/><circle cx="30.500" cy="28.500" r="4" fill="#B9773F"/><path d="M27 27a4.200 4.200 0 0 1 7 0z" fill="#E2BC8B"/><path d="M14 18.500h20" stroke="#8A5233" stroke-width="1.600" stroke-linecap="round"/>`,
  docedeleite: `${frasco('#4E83BE', '#FFF6E4', '#CF8A3C')}<path d="M17 29c0-3.500 4-5 7-5s7 1.500 7 5c0 3-14 3-14 0z" fill="#DE9A3E"/><path d="M20 27.500c2-1.500 5-1.500 7 0" stroke="#FFE1AE" stroke-width="1.600" stroke-linecap="round" fill="none"/>`,
  acucar: '<path d="M12 12h24l2 28H10z" fill="#F7F1E8"/><path d="M12 12h24l.500 6h-25z" fill="#8FB9E3"/><path d="M17 34q7-12 14 0z" fill="#fff" stroke="#C7D6E4" stroke-width="1.200"/>',
  acucarcor: (c) => `<path d="M14 15h20v23a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" fill="#F4F7FA" stroke="#B9C6D2" stroke-width="1.200"/><path d="M15 21q9-4 18 0v17a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3z" fill="${c}"/><g fill="#fff" opacity=".75"><circle cx="19" cy="25" r=".9"/><circle cx="24" cy="23" r=".9"/><circle cx="29" cy="26" r=".9"/><circle cx="21" cy="30" r=".9"/><circle cx="27" cy="31" r=".9"/><circle cx="18.500" cy="35" r=".9"/><circle cx="24" cy="36" r=".9"/><circle cx="30" cy="35" r=".9"/></g><rect x="12.500" y="7" width="23" height="8" rx="2.500" fill="${escuro(c, 0.15)}"/><g fill="#fff"><circle cx="19" cy="10" r="1"/><circle cx="24" cy="10" r="1"/><circle cx="29" cy="10" r="1"/></g>`,
  corante: '<g stroke="#fff" stroke-width="1"><path d="M9 21l2.500-5V9h4v7l2.500 5v18a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2z" fill="#E2453C"/><path d="M30 21l2.500-5V9h4v7l2.500 5v18a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2z" fill="#4CA64F"/><path d="M19.500 23l2.500-5v-8h4v8l2.500 5v17a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2z" fill="#3F8FE0"/></g><g fill="#F7F1E8"><path d="M9.500 27h8v7h-8zM30.500 27h8v7h-8zM20 28.500h8v7h-8z"/></g><path d="M12 9l1.500-5L15 9zM33 9l1.500-5L36 9zM22.500 10L24 4.500 25.500 10z" fill="#EDEFF2" stroke="#B9C1C9" stroke-width=".7"/>',
  canela: '<g transform="rotate(-28 24 24)"><rect x="6" y="13" width="36" height="8" rx="4" fill="#A8622F"/><rect x="6" y="20.500" width="36" height="8" rx="4" fill="#8F4E22"/><rect x="6" y="28" width="36" height="8" rx="4" fill="#B5703A"/><path d="M10 15.500h27M10 23h27M10 30.500h27" stroke="#D99B62" stroke-width="1.400" stroke-linecap="round"/><path d="M39.500 15a2 2 0 1 1-1.500 3M39.500 22.500a2 2 0 1 1-1.500 3M39.500 30a2 2 0 1 1-1.500 3" stroke="#5B2E12" stroke-width="1.100" fill="none"/><rect x="21" y="11.500" width="5" height="26" rx="1.500" fill="#E9D3B8"/></g>',
  gas: '<rect x="13" y="14" width="22" height="27" rx="7" fill="#5C88B8"/><rect x="18" y="8" width="12" height="7" rx="2" fill="none" stroke="#45688F" stroke-width="3"/><path d="M24 22c-3 4-4 5-4 7.500a4 4 0 0 0 8 0c0-2.500-1-3.500-4-7.500z" fill="#F2B63C"/>',
  forminha4: (c) => copo(c, 4), forminha4dupla: (c) => copo(c, 4, true), forminha5: (c) => copo(c, 5), forminha5dupla: (c) => copo(c, 5, true), forminha: (c) => copo(c, 0),
  forminhaflor: (c) => `<g fill="${c}" stroke="${escuro(c, 0.15)}" stroke-width=".6">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<circle cx="37.500" cy="24" r="7" transform="rotate(${a} 24 24)"/>`).join('')}</g><g fill="${claro(c, 0.45)}">${[22, 67, 112, 157, 202, 247, 292, 337].map((a) => `<circle cx="35" cy="24" r="5.400" transform="rotate(${a} 24 24)"/>`).join('')}</g><circle cx="24" cy="24" r="11" fill="${escuro(c, 0.15)}"/><circle cx="24" cy="24" r="9.500" fill="#5E321D"/><g stroke="#BE7748" stroke-width="1.900" stroke-linecap="round"><path d="M18.500 21l3-1.500M26 19l2.500 2M19.500 27l2.500 1.500M26 28.500l3-2M23 23.500l2.500 1M29.500 23.500l.500 1.500"/></g>`,
  forminhatransp: '<circle cx="24" cy="21" r="11" fill="#5A3422"/><g stroke="#8D583A" stroke-width="2" stroke-linecap="round"><path d="M18 15l3-1.500M26 13.500l2.500 1.800M22.500 18l3 .500"/></g><path d="M8 19h32l-5 20a3 3 0 0 1-3 2.300H16A3 3 0 0 1 13 39z" fill="#BFE0F2" opacity=".62"/><path d="M8 19h32l-5 20a3 3 0 0 1-3 2.300H16A3 3 0 0 1 13 39z" fill="none" stroke="#7FB2D0" stroke-width="1.800" stroke-linejoin="round"/><path d="M15.500 20l3 20.500M24 20v20.500M32.500 20l-3 20.500" stroke="#7FB2D0" stroke-width="1.300"/><path d="M12.500 23l2 9" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  fitafina: (c) => rolo(c, 6), fitamedia: (c) => rolo(c, 13), fitagrossa: (c) => rolo(c, 21),
  laco: (c) => `<path d="M23 25l-8 16 5-2 3 4 3-17zM25 25l8 16-5-2-3 4-3-17z" fill="${escuro(c, 0.18)}"/><path d="M24 22C16 11 7 13 8 21c0 8 9 9 16 3 7 6 16 5 16-3 1-8-8-10-16 1z" fill="${c}" stroke="${escuro(c, 0.22)}" stroke-width=".8"/><path d="M12 18c3-1 6 1 9 4M36 18c-3-1-6 1-9 4" stroke="${escuro(c, 0.25)}" stroke-width="1.300" stroke-linecap="round" fill="none"/><circle cx="24" cy="23" r="4" fill="${claro(c, 0.3)}"/>`,
  blister: `<path d="M5 15l5-5h28l5 5v22a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="#D7EAF5"/><path d="M5 15h38v22a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="#EAF5FB" stroke="#8DB6CD" stroke-width="1.400"/>${[[14, 22], [24, 22], [34, 22], [14, 33], [24, 33], [34, 33]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4.700" fill="#C6DFEC" stroke="#8DB6CD" stroke-width="1"/><circle cx="${x}" cy="${y}" r="3.300" fill="${['#7A4A30', '#F5D9A8', '#DF3B33'][(i + (i > 2 ? 1 : 0)) % 3]}"/>`).join('')}<path d="M9 20v12" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  saquinho: '<path d="M16 6c3 2 5-1 8 0s5-2 8 0l-4 9h-8z" fill="#D9ECF6" stroke="#8DB6CD" stroke-width="1.200" stroke-linejoin="round"/><path d="M20 15h8c6 5 10 12 9 21a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5c-1-9 3-16 9-21z" fill="#E6F3FA" stroke="#8DB6CD" stroke-width="1.300"/><circle cx="18.500" cy="34" r="4.700" fill="#7A4A30"/><circle cx="29.500" cy="34" r="4.700" fill="#F5D9A8"/><circle cx="24" cy="27" r="4.700" fill="#EE8FA6"/><path d="M15 26c1-3 2-5 4-7" stroke="#fff" stroke-width="2.200" stroke-linecap="round" fill="none"/><path d="M24 15.500c-4-4-8-3-8 0s4 3 8 0c4 3 8 3 8 0s-4-4-8 0z" fill="#E07F94"/><circle cx="24" cy="15.500" r="2" fill="#C9627A"/>',
  caixa: '<path d="M8 18l16-7 16 7v18l-16 7-16-7z" fill="#CC786D"/><path d="M8 18l16 7 16-7-16-7z" fill="#E5A49B"/><path d="M24 25v18" stroke="#A8564B" stroke-width="2"/><path d="M16 14.500l16 7v7" stroke="#F8E3DE" stroke-width="2.500" fill="none"/>',
  etiqueta: '<path d="M8 22L22 8h16a2 2 0 0 1 2 2v16L26 40a3 3 0 0 1-4 0L8 26a3 3 0 0 1 0-4z" fill="#D6B47C"/><circle cx="33" cy="15" r="3" fill="#FBF6F1"/><path d="M17 25l6 6M22 20l6 6" stroke="#86683A" stroke-width="2.500" stroke-linecap="round"/>',
  sacola: '<path d="M11 16h26l2 25H9z" fill="#E5A49B"/><path d="M18 20v-5a6 6 0 0 1 12 0v5" stroke="#A8564B" stroke-width="2.800" fill="none" stroke-linecap="round"/>',
};
// Caixinha do mercado aberta, vista de cima, com o número certo de doces e uma cor para cada tamanho.
const CAIXAS_IC = { 2: '#CC786D', 4: '#6FA3D6', 6: '#E0A03C', 8: '#7FA86B', 9: '#A77BB9', 12: '#D9708F', 16: '#7B4A2E' };
Object.entries(CAIXAS_IC).forEach(([un, cor]) => {
  const [c, l] = GRADE[un], q = Math.min(32 / c, 32 / l, 14), w = c * q + 5, h = l * q + 5, x0 = 24 - w / 2, y0 = 24 - h / 2, massa = ['#5A3422', '#F1DEB9', '#EE8FA6', '#7A4A30'];
  let s = `<rect x="${n1(x0)}" y="${n1(y0)}" width="${n1(w)}" height="${n1(h)}" rx="4" fill="${cor}"/><rect x="${n1(x0 + 1.7)}" y="${n1(y0 + 1.7)}" width="${n1(w - 3.4)}" height="${n1(h - 3.4)}" rx="2.6" fill="#fff" opacity=".82"/>`;
  for (let i = 0; i < un; i++) { const cx = x0 + 2.5 + (i % c + 0.5) * q, cy = y0 + 2.5 + (Math.floor(i / c) + 0.5) * q, r = q * 0.44; s += `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}" fill="${cor}" opacity=".45"/><circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r * 0.76)}" fill="${massa[(i + Math.floor(i / c)) % 4]}"/>`; }
  P[`caixa${un}`] = s;
});
export const ICONES_PROD = Object.keys(P);
export const NOMES_ICONES = { lata: 'Lata', caixinha: 'Caixinha', leitepo: 'Leite em pó', leitepo2: 'Leite em pó, outra marca', pacote: 'Pacote', cacau: 'Chocolate em pó', coco: 'Coco', cocoralado: 'Coco ralado', garrafa: 'Leite de coco', morango: 'Morango', pomorango: 'Pó de sorvete de morango', uva: 'Uva', maracuja: 'Maracujá', limao: 'Limão', siciliano: 'Limão siciliano', biscoito: 'Biscoito', minioreo: 'Biscoito mini', kitkat: 'Kit Kat', leitepofino: 'Leite em pó fino', amendoim: 'Amendoim', amendoimtri: 'Amendoim triturado', pacoca: 'Paçoca', castanha: 'Castanha', granulado: 'Granulado', granuladoescuro: 'Granulado escuro', granuladobranco: 'Granulado branco', split: 'Granulado split', splitbranco: 'Granulado split branco', chocoball: 'Chocoball', chocoballpreto: 'Chocoball preto', micanga: 'Miçanga', confete: 'Confete', manteiga: 'Manteiga', pastaamericana: 'Pasta americana', pote: 'Pote', avela: 'Creme de avelã', docedeleite: 'Doce de leite', acucar: 'Açúcar', acucarcor: 'Açúcar colorido', corante: 'Corante', canela: 'Canela', gas: 'Gás', forminha4: 'Forminha nº 4', forminha4dupla: 'Forminha nº 4 dupla', forminha5: 'Forminha nº 5', forminha5dupla: 'Forminha nº 5 dupla', forminha: 'Forminha', forminhaflor: 'Forminha flor', forminhatransp: 'Forminha transparente', fitafina: 'Fita fina', fitamedia: 'Fita média', fitagrossa: 'Fita grossa', laco: 'Laço', blister: 'Blister', saquinho: 'Saquinho', caixa: 'Caixa', etiqueta: 'Etiqueta', sacola: 'Sacola', ...Object.fromEntries(Object.keys(CAIXAS_IC).map((un) => [`caixa${un}`, `Caixa de ${un}`])) };
// O desenho fica guardado como "chave" ou, nos que têm cor, "chave|#cor".
const COR_BASE = { forminhaflor: '#EE9AB0', laco: '#E07F94', acucarcor: '#F29BB2', forminha: '#D6B47C' };
export const separaIcone = (icone) => { const [k, c] = String(icone || '').split('|'); const chave = Object.hasOwn(P, k) ? k : ''; return { chave, temCor: typeof P[chave] === 'function', cor: hexOk(c) ? c : COR_BASE[chave] || '#8A5A3B' }; };
export const prodSvg = (icone) => { const { chave, temCor, cor } = separaIcone(icone); const d = P[chave || 'sacola']; return `<svg class="prod-ic" viewBox="0 0 48 48" aria-hidden="true">${temCor ? d(cor) : d}</svg>`; };
// Escolhe um desenho pelo nome, para quem cadastra não precisar procurar.
const PELO_NOME = [
  [/mini.*(oreo|biscoito|bolacha)/, 'minioreo'], [/forminha.*(flor|petala)/, 'forminhaflor'], [/forminha.*(transp|acetato|cristal)/, 'forminhatransp'],
  // festa antes de comida: "forminha laranja" é cor, não fruta
  [/laco/, 'laco'], [/fita|cetim/, (n) => (/gross|larg/.test(n) ? 'fitagrossa' : /fin[oa]/.test(n) ? 'fitafina' : 'fitamedia')],
  [/forminha|^forma/, (n) => { const t = /(?:n\D{0,3}|\b)([45])\b/.exec(n); return t ? `forminha${t[1]}${/dupl/.test(n) ? 'dupla' : ''}` : 'forminha'; }],
  [/leite em po|leite ninho/, (n) => (/fino|peneirad/.test(n) ? 'leitepofino' : /italac|outra marca/.test(n) ? 'leitepo2' : 'leitepo')],
  [/condensado|atum|milho/, 'lata'], [/creme de leite|leite uht|leite integral|suco/, 'caixinha'], [/doce de leite|caramelo/, 'docedeleite'], [/nutella|avela/, 'avela'],
  [/sorvete.*morango|po.*morango/, 'pomorango'], [/corante/, 'corante'], [/canela/, 'canela'], [/kit ?kat/, 'kitkat'], [/pacoca/, 'pacoca'], [/pasta americana/, 'pastaamericana'],
  [/split.*branc|branc.*split/, 'splitbranco'], [/split/, 'split'], [/granulado.*branc/, 'granuladobranco'], [/granulado.*(escuro|amargo|preto)/, 'granuladoescuro'], [/granulado/, 'granulado'],
  [/chocoball.*(preto|escuro)/, 'chocoballpreto'], [/chocoball/, 'chocoball'], [/micanga/, 'micanga'], [/confete|bolinha/, 'confete'],
  [/(chocolate|cacau).*po|^cacau/, 'cacau'], [/coco.*(ralado|umido|seco|floco)/, 'cocoralado'], [/leite de coco|leite|essencia|oleo|vinho|licor/, 'garrafa'], [/coco/, 'coco'],
  [/pasta|mel\b|geleia/, 'pote'], [/morango|cereja/, 'morango'], [/uva/, 'uva'], [/maracuja/, 'maracuja'], [/sicilian/, 'siciliano'], [/limao|laranja$/, 'limao'], [/oreo|biscoito|bolacha/, 'biscoito'],
  [/amendoim.*(tritur|picad|moid|xerem)/, 'amendoimtri'], [/amendoim/, 'amendoim'], [/castanha|nozes|caju/, 'castanha'], [/manteiga|margarina/, 'manteiga'],
  [/acucar/, (n) => (corDoNome(n) || /colorid/.test(n) ? 'acucarcor' : 'acucar')], [/gas\b/, 'gas'],
  [/blister/, 'blister'], [/saquinho|celofane/, 'saquinho'], [/tag|etiqueta|adesivo|cartao/, 'etiqueta'], [/sacola|saco/, 'sacola'], [/caix/, 'caixa'],
];
export function iconePeloNome(nome, grupo) {
  const n = normal(nome);
  const cx = /caix/.test(n) && /\d+/.exec(n); if (cx && Object.hasOwn(P, `caixa${cx[0]}`)) return `caixa${cx[0]}`;
  const r = PELO_NOME.find(([re]) => re.test(n)); const k = r ? (typeof r[1] === 'function' ? r[1](n) : r[1]) : grupo === 'encomenda' ? 'caixa' : 'pacote';
  const cor = typeof P[k] === 'function' && corDoNome(n); return cor ? `${k}|${cor}` : k;
}

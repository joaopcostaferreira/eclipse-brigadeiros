// Desenhos do app: cada doce visto de cima, na forminha (como nas fotos da Eclipse), a caixinha montada e os itens do mercado.
import { normal } from './calc.js';

const n1 = (x) => Math.round(x * 10) / 10;
// Sorteio sempre igual para o mesmo doce, para o desenho não mudar a cada tela.
const sorteio = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
const pontos = (rnd, q, r, passo) => { const l = []; for (let t = 0; l.length < q && t < q * 14; t++) { const a = rnd() * 6.2832, d = Math.sqrt(rnd()) * r, x = 50 + Math.cos(a) * d, y = 50 + Math.sin(a) * d; if (l.every((p) => (p[0] - x) ** 2 + (p[1] - y) ** 2 > passo * passo)) l.push([x, y]); } return l; };
const PREGAS = (() => { let d = ''; for (let i = 0; i <= 88; i++) { const a = (i / 88) * 6.2832, r = 44.5 + Math.cos((i / 88) * 6.2832 * 22) * 2.8; d += `${i ? 'L' : 'M'}${n1(50 + Math.cos(a) * r)} ${n1(50 + Math.sin(a) * r)}`; } return d + 'Z'; })();
const LINHAS = (() => { let d = ''; for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.2832; d += `M${n1(50 + Math.cos(a) * 34)} ${n1(50 + Math.sin(a) * 34)}L${n1(50 + Math.cos(a) * 46)} ${n1(50 + Math.sin(a) * 46)}`; } return d; })();

const T = {
  granulado: (r, c) => pontos(r, 46, 29, 6.2).map(([x, y], i) => { const a = r() * 180; return `<rect x="${n1(x - 5)}" y="${n1(y - 1.5)}" width="10" height="3" rx="1.5" fill="${c[i % c.length]}" transform="rotate(${n1(a)} ${n1(x)} ${n1(y)})"/>`; }).join(''),
  bolinhas: (r, c) => pontos(r, 70, 30, 6).map(([x, y]) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="3.4" fill="${c[Math.floor(r() * c.length)]}"/><circle cx="${n1(x - 1)}" cy="${n1(y - 1)}" r="1" fill="#fff" opacity=".45"/>`).join(''),
  confete: (r, c) => pontos(r, 17, 26, 11).map(([x, y]) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="5.2" fill="${c[Math.floor(r() * c.length)]}"/><circle cx="${n1(x - 1.4)}" cy="${n1(y - 1.6)}" r="1.5" fill="#fff" opacity=".5"/>`).join(''),
  coco: (r, c) => pontos(r, 70, 30, 4.6).map(([x, y]) => { const a = r() * 6.28, d = 3.4; return `<path d="M${n1(x - Math.cos(a) * d)} ${n1(y - Math.sin(a) * d)}L${n1(x + Math.cos(a) * d)} ${n1(y + Math.sin(a) * d)}" stroke="${c[Math.floor(r() * c.length)]}" stroke-width="1.5" stroke-linecap="round"/>`; }).join(''),
  acucar: (r, c) => pontos(r, 80, 31, 3.6).map(([x, y]) => `<circle cx="${n1(x)}" cy="${n1(y)}" r=".9" fill="${c[0]}" opacity=".8"/>`).join(''),
  farelo: (r, c) => pontos(r, 44, 29, 5.4).map(([x, y]) => { const s = 2 + r() * 2.6; return `<rect x="${n1(x - s / 2)}" y="${n1(y - s / 2)}" width="${n1(s)}" height="${n1(s)}" rx=".8" fill="${c[Math.floor(r() * c.length)]}" transform="rotate(${n1(r() * 90)} ${n1(x)} ${n1(y)})"/>`; }).join(''),
  roseta: (r, c) => { let s = `<circle cx="50" cy="49" r="20" fill="${c[0]}"/>`; for (let v = 0; v < 3; v++) { const R = 18 - v * 6, q = 7 - v; for (let i = 0; i < q; i++) { const a = (i / q) * 6.2832 + v * 0.5; const x = 50 + Math.cos(a) * R, y = 49 + Math.sin(a) * R; s += `<path d="M50 49Q${n1(50 + Math.cos(a + 0.9) * R)} ${n1(49 + Math.sin(a + 0.9) * R)} ${n1(x)} ${n1(y)}" fill="none" stroke="${i % 2 ? c[1] : c[0]}" stroke-width="${7 - v * 1.4}" stroke-linecap="round"/>`; } } return s + `<circle cx="50" cy="49" r="2.4" fill="${c[1]}"/>`; },
  barras: (r, c) => [-14, -5, 4, 13].map((d) => `<rect x="${46 + d}" y="31" width="6.4" height="38" rx="2" fill="${c[0]}"/><rect x="${47 + d}" y="33" width="1.6" height="34" rx=".8" fill="${c[1]}" opacity=".7"/>`).join(''),
  sementes: (r, c) => pontos(r, 13, 23, 9).map(([x, y]) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="2.6" ry="1.7" fill="${c[0]}" transform="rotate(${n1(r() * 180)} ${n1(x)} ${n1(y)})"/>`).join(''),
  fruta: (r, c) => `<circle cx="50" cy="48" r="13.5" fill="${c[0]}"/><path d="M42 43a10 10 0 0 1 8-6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".6"/>`,
  metade: (r, c) => `<path d="M50 17a33 33 0 0 1 0 66z" fill="${c[0]}"/>`,
  tercos: (r, c) => `<path d="M39 19a33 33 0 0 0 0 62z" fill="${c[0]}"/><path d="M61 19a33 33 0 0 1 0 62z" fill="${c[1]}"/>`,
  manchas: (r, c) => pontos(r, 9, 22, 13).map(([x, y], i) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(8 + r() * 3)}" fill="${c[i % c.length]}" opacity=".85"/>`).join(''),
  coracao: (r, c) => `<path d="M50 66C36 56 34 48 37 42.500c3-5.500 10-5.500 13 .5 3-6 10-6 13-.5C66 48 64 56 50 66z" fill="${c[0]}"/>`,
  flor: (r, c) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="37" rx="8" ry="11" fill="${c[0]}" transform="rotate(${a} 50 50)"/>`).join('') + `<circle cx="50" cy="50" r="6.5" fill="${c[1]}"/>`,
  especial: (r, c) => { const p = [0, 60, 120, 180, 240, 300].map((a) => `<circle cx="50" cy="29.5" r="10.8" transform="rotate(${a} 50 50)"/>`).join(''); return `<g fill="#000" opacity=".16" transform="translate(0 2.500)">${p}</g><g fill="${c[0]}">${p}<circle cx="50" cy="50" r="16"/></g><circle cx="50" cy="50" r="8" fill="${c[1]}"/><path d="M43 27a8 8 0 0 1 7-5" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/>`; },
  arte: (r, c) => `<circle cx="50" cy="50" r="23.500" fill="#fff"/><circle cx="50" cy="50" r="20.500" fill="none" stroke="${c[0]}" stroke-width="2.600" stroke-dasharray="4 3"/><path d="M50 35l4.600 9.800 10.600 1.300-7.800 7.300 2 10.600L50 58.800 40.600 64l2-10.600-7.800-7.300 10.600-1.300z" fill="${c[1]}"/>`,
  cravo: () => '<circle cx="50" cy="49" r="4.200" fill="#5B3A28"/><circle cx="50" cy="49" r="1.7" fill="#8A6246"/>',
};
const MARROM = ['#7A4A30', '#8D583A', '#6A3E27'];
// [quem casa com o nome, cor da massa, camadas]
const ESTILOS = [
  [/ninho.*nutella/, '#F3DDB4', [['acucar', ['#fff']], ['roseta', ['#7B4A2E', '#99623F']]]],
  [/morang.*nutella/, '#F2A3B4', [['acucar', ['#fff']], ['roseta', ['#7B4A2E', '#99623F']]]],
  [/ninho colorido 2/, '#F6C3D0', [['metade', ['#BFD9F2']], ['acucar', ['#fff']]]],
  [/ninho colorido/, '#F6C3D0', [['acucar', ['#fff']]]],
  [/coco queimado/, '#A9713F', [['coco', ['#D8A266', '#8C5A30', '#EBC48E']]]],
  [/tradicional|granulado/, '#5A3422', [['granulado', MARROM]]],
  [/beijinho/, '#F3E6D2', [['coco', ['#fff', '#FFFDF6']], ['cravo', []]]],
  [/prestigio/, '#4A2A1C', [['coco', ['#FFF7EA', '#EADCC8']]]],
  [/amendoim|pacoca/, '#C08A4E', [['farelo', ['#E0B277', '#A8733C', '#D09C5F']]]],
  [/meio amargo|70/, '#33190F', [['granulado', ['#4E2B1B', '#5C3524', '#40210F']]]],
  [/uva/, '#EFE0BF', [['acucar', ['#fff']], ['fruta', ['#7A4A8E']]]],
  [/kit ?kat/, '#6B3F28', [['barras', ['#8F5A3A', '#C08C64']]]],
  [/split|banana/, '#F3D77A', [['granulado', MARROM]]],
  [/4 leites|quatro leites/, '#F2E3C6', [['bolinhas', ['#fff', '#FBF1DC']]]],
  [/casadinho/, '#F1DEB9', [['metade', ['#6B3F28']], ['acucar', ['#fff']]]],
  [/sensacao/, '#EE9AB0', [['metade', ['#5A3422']]]],
  [/chocoball/, '#5A3422', [['bolinhas', ['#6B3A25', '#6B3A25', '#F5E9D8']]]],
  [/micanga/, '#F6E7CF', [['bolinhas', ['#EE7FA0', '#7FB6E6', '#F6CE5B', '#8CCB9B', '#B98BDB']]]],
  [/confete|m&m/, '#5A3422', [['confete', ['#E25555', '#F2B63C', '#4C9BE0', '#59B26B', '#F28A3C']]]],
  [/oreo|cookies/, '#EFE6DA', [['farelo', ['#2C2422', '#403532', '#1F1918']]]],
  [/caju|castanha|nozes/, '#D9AE73', [['farelo', ['#F1D6A5', '#B98448', '#E6C084']]]],
  [/maracuja/, '#F3C64A', [['sementes', ['#3A2A1C']]]],
  [/limao/, '#D6E7A0', [['coco', ['#8DBB4C', '#F6FBE6', '#B2D26F']]]],
  [/churros/, '#D8A05A', [['acucar', ['#FFF1D6']], ['roseta', ['#A8652C', '#C98744']]]],
  [/napolitano/, '#F6E9D2', [['tercos', ['#5A3422', '#EE9AB0']]]],
  [/stikadinho/, '#F1A2B5', [['granulado', ['#5A3422', '#7A4A30']]]],
  [/lua de mel|mel$/, '#E7B04E', [['farelo', ['#FBE6B4', '#C98A2C']]]],
  [/tie dye/, '#F7E7EC', [['manchas', ['#F39BB6', '#9CC8F0', '#F6DA77', '#C6A4E4']]]],
  [/leite em po|leite ninho|^ninho/, '#F4E2BC', [['acucar', ['#fff']]]],
  [/moranguinho|morango|bicho/, '#EE8FA6', [['acucar', ['#fff']]]],
  [/branco/, '#F6EBD9', [['granulado', ['#fff', '#FBF2E2', '#EFE0C8']]]],
  [/formato|especial/, '#DCC3A2', [['especial', ['#F2A3B4', '#F6CE5B']]]],
  [/^arte|aplique|topper|papel de arroz/, '#5A3422', [['arte', ['#7FB6E6', '#F2B63C']]]],
  [/carimbo/, '#F6DCE2', [['coracao', ['#CC786D']]]],
  [/ejetor/, '#F9EEDD', [['flor', ['#EE9AB0', '#D6B47C']]]],
  [/doce de leite|caramelo/, '#C98744', [['acucar', ['#FFE9C6']]]],
  [/pistache/, '#B9CB85', [['farelo', ['#8CA653', '#DCE6B4']]]],
  [/cafe|capuccino/, '#7A5238', [['acucar', ['#E8D3BB']]]],
];
const cache = new Map();
const uri = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`;
export const hexOk = (c) => /^#[0-9a-f]{6}$/i.test(c || '');

function svgDoce(nome, forma, x = 0, y = 0, k = 1) {
  const n = normal(nome); const r = sorteio(n || 'doce');
  const e = ESTILOS.find(([re]) => re.test(n)) || [null, ['#C98F6B', '#E9C9A2', '#E6A0A8', '#A8734D', '#D9B777'][Math.floor(r() * 5)], [['acucar', ['#fff']]]];
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="${PREGAS}" fill="${forma}"/><path d="${LINHAS}" stroke="#000" stroke-opacity=".13" stroke-width="1.6"/><circle cx="50" cy="51.500" r="34" fill="#000" opacity=".18"/><circle cx="50" cy="50" r="33" fill="${e[1]}"/>${e[2].map(([t, c]) => T[t](r, c)).join('')}<path d="M50 83a33 33 0 0 0 31-44 34 34 0 0 1-55 34 33 33 0 0 0 24 10z" fill="#000" opacity=".1"/><path d="M27 41a25 25 0 0 1 16-15" stroke="#fff" stroke-width="3.400" stroke-linecap="round" fill="none" opacity=".35"/></g>`;
}
const FORMA = '#E9D3B8';
export function doceSrc(nome, forma = FORMA) {
  const f = hexOk(forma) ? forma : FORMA; const k = `d|${normal(nome)}|${f}`;
  if (!cache.has(k)) cache.set(k, uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${svgDoce(nome, f)}</svg>`));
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
    cache.set(k, uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c * 50 + 12} ${l * 50 + 12}">${s}</svg>`));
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
  if (!cache.has(k)) cache.set(k, uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${colunas * 50 + (fileiras > 1 ? 25 : 0)} ${fileiras * 45 + 6}">${lista.map((nm, i) => { const f = Math.floor(i / colunas); return svgDoce(nm, fs.length ? fs[(i + f) % fs.length] : FORMA, (i % colunas) * 50 + (f % 2 ? 25 : 0), f * 45, 0.5); }).join('')}</svg>`));
  return cache.get(k);
}

/* ---------- Itens do mercado ---------- */
const P = {
  lata: '<rect x="11" y="10" width="26" height="30" rx="4" fill="#C9CDD2"/><rect x="11" y="16" width="26" height="18" fill="#E9A3B0"/><path d="M24 20c-3 4-5 6-5 8.500a5 5 0 0 0 10 0c0-2.500-2-4.500-5-8.500z" fill="#fff"/><ellipse cx="24" cy="11" rx="13" ry="3.500" fill="#E3E6EA"/>',
  caixinha: '<path d="M13 14l4-6h14l4 6v26H13z" fill="#F4EDE2"/><path d="M13 14l4-6h14l4 6z" fill="#D9C7AC"/><rect x="13" y="22" width="22" height="11" fill="#6FA3D6"/><circle cx="24" cy="27.500" r="3.500" fill="#fff"/>',
  leitepo: '<rect x="10" y="12" width="28" height="28" rx="4" fill="#F3C64A"/><rect x="10" y="8" width="28" height="7" rx="2.500" fill="#C99425"/><rect x="14" y="20" width="20" height="13" rx="3" fill="#FFF8E4"/><path d="M18 29q6-8 12 0z" fill="#E7D3A6"/>',
  pacote: '<path d="M12 10h24l2 5-1.500 25h-25L10 15z" fill="#7B4A2E"/><path d="M12 10h24l2 5H10z" fill="#5A3422"/><rect x="15" y="20" width="18" height="12" rx="3" fill="#F1DEB9"/><circle cx="24" cy="26" r="3.500" fill="#7B4A2E"/>',
  coco: '<circle cx="24" cy="25" r="16" fill="#6B4630"/><path d="M9 22a16 16 0 0 1 30 0 15 7 0 0 1-30 0z" fill="#fff"/><ellipse cx="24" cy="21.500" rx="11" ry="4.500" fill="#EDE4D6"/>',
  garrafa: '<path d="M20 6h8v7l4 6v21a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V19l4-6z" fill="#EFE6DA"/><rect x="19" y="4" width="10" height="5" rx="1.500" fill="#6B4630"/><rect x="16" y="23" width="16" height="12" fill="#8DBB4C"/><circle cx="24" cy="29" r="3.500" fill="#fff"/>',
  morango: '<path d="M24 42C13 35 9 26 12 20c3-5 9-4 12-2 3-2 9-3 12 2 3 6-1 15-12 22z" fill="#E2495B"/><path d="M24 19l-8-5 6 0-1-6 3 4 3-4-1 6 6 0z" fill="#59A65B"/><g fill="#FFE3A8"><circle cx="18" cy="25" r="1.200"/><circle cx="24" cy="27" r="1.200"/><circle cx="30" cy="25" r="1.200"/><circle cx="21" cy="32" r="1.200"/><circle cx="27" cy="33" r="1.200"/></g>',
  uva: '<path d="M24 12c0-4 3-6 6-6" stroke="#6B4630" stroke-width="2.500" fill="none" stroke-linecap="round"/><g fill="#7A4A8E"><circle cx="16" cy="18" r="5.500"/><circle cx="25" cy="17" r="5.500"/><circle cx="33" cy="19" r="5.500"/><circle cx="20" cy="26" r="5.500"/><circle cx="29" cy="27" r="5.500"/><circle cx="24" cy="35" r="5.500"/></g><g fill="#A77BB9"><circle cx="14.500" cy="16.500" r="1.500"/><circle cx="23.500" cy="15.500" r="1.500"/><circle cx="18.500" cy="24.500" r="1.500"/></g>',
  maracuja: '<circle cx="24" cy="24" r="17" fill="#E9B23A"/><circle cx="24" cy="24" r="13" fill="#FFF1C9"/><circle cx="24" cy="24" r="10.500" fill="#F3C64A"/><g fill="#3A2A1C"><ellipse cx="20" cy="20" rx="2" ry="1.300"/><ellipse cx="28" cy="20" rx="2" ry="1.300"/><ellipse cx="24" cy="25" rx="2" ry="1.300"/><ellipse cx="19" cy="28" rx="2" ry="1.300"/><ellipse cx="29" cy="28" rx="2" ry="1.300"/></g>',
  limao: '<circle cx="24" cy="24" r="17" fill="#8DBB4C"/><circle cx="24" cy="24" r="13.500" fill="#EEF6CF"/><path d="M24 12v24M12 24h24M15.500 15.500l17 17M32.500 15.500l-17 17" stroke="#8DBB4C" stroke-width="1.800"/>',
  biscoito: '<ellipse cx="24" cy="29" rx="17" ry="13" fill="#352B28"/><ellipse cx="24" cy="26.500" rx="17" ry="13.500" fill="#fff"/><circle cx="24" cy="21" r="16.500" fill="#463A35"/><circle cx="24" cy="21" r="13" fill="none" stroke="#8A776F" stroke-width="2" stroke-dasharray="3 2.500"/><path d="M24 13l2.300 5.300 5.700.500-4.300 3.800 1.300 5.600-5-3-5 3 1.300-5.600-4.300-3.800 5.700-.500z" fill="#A08D85"/>',
  minioreo: '<path d="M12 17h24l-2.500 22a3 3 0 0 1-3 2.500h-13a3 3 0 0 1-3-2.500z" fill="#3F7FC4"/><path d="M13 26h22l-1 8H14z" fill="#fff"/><g fill="#2F2725"><circle cx="19.500" cy="30" r="2.600"/><circle cx="28.500" cy="30" r="2.600"/></g><g stroke="#fff" stroke-width="1.300"><circle cx="15.500" cy="14" r="5.200" fill="#2F2725"/><circle cx="32.500" cy="14" r="5.200" fill="#2F2725"/><circle cx="24" cy="10.500" r="5.600" fill="#3A302D"/></g><g fill="none" stroke="#7B6A64" stroke-width="1.200" stroke-dasharray="1.800 1.500"><circle cx="15.500" cy="14" r="2.600"/><circle cx="32.500" cy="14" r="2.600"/><circle cx="24" cy="10.500" r="2.900"/></g><path d="M11 17h26v3H11z" fill="#2C639F"/>',
  leitepofino: '<path d="M33 13.500l10-4.500" stroke="#9F7F4C" stroke-width="3.600" stroke-linecap="round"/><path d="M7 14h27a13.500 12 0 0 1-27 0z" fill="#DCE3EA"/><path d="M11 18.500h19M14 22.500h13M14.500 15v8M20.500 15v10.500M26.500 15v8" stroke="#A9B6C2" stroke-width="1.200"/><rect x="5" y="11.500" width="31" height="4" rx="2" fill="#8C9AA8"/><g fill="#E9D7AC"><circle cx="16" cy="29" r="1.200"/><circle cx="20.500" cy="28.500" r="1.200"/><circle cx="25" cy="29.500" r="1.200"/><circle cx="18" cy="32.500" r="1.200"/><circle cx="23" cy="32.500" r="1.200"/></g><path d="M6 42q14.500-13 29 0z" fill="#F6E7BF"/><path d="M12 42q8.500-7 17 0z" fill="#E9D7AC"/>',
  forminhaflor: '<circle cx="37.5" cy="24.0" r="7" fill="#EE9AB0"/><circle cx="33.5" cy="33.5" r="7" fill="#EE9AB0"/><circle cx="24.0" cy="37.5" r="7" fill="#EE9AB0"/><circle cx="14.5" cy="33.5" r="7" fill="#EE9AB0"/><circle cx="10.5" cy="24.0" r="7" fill="#EE9AB0"/><circle cx="14.5" cy="14.5" r="7" fill="#EE9AB0"/><circle cx="24.0" cy="10.5" r="7" fill="#EE9AB0"/><circle cx="33.5" cy="14.5" r="7" fill="#EE9AB0"/><circle cx="34.2" cy="28.2" r="5.4" fill="#F7C3D0"/><circle cx="28.2" cy="34.2" r="5.4" fill="#F7C3D0"/><circle cx="19.8" cy="34.2" r="5.4" fill="#F7C3D0"/><circle cx="13.8" cy="28.2" r="5.4" fill="#F7C3D0"/><circle cx="13.8" cy="19.8" r="5.4" fill="#F7C3D0"/><circle cx="19.8" cy="13.8" r="5.4" fill="#F7C3D0"/><circle cx="28.2" cy="13.8" r="5.4" fill="#F7C3D0"/><circle cx="34.2" cy="19.8" r="5.4" fill="#F7C3D0"/><circle cx="24" cy="24" r="11" fill="#D97891"/><circle cx="24" cy="24" r="9.500" fill="#5A3422"/><g stroke="#8D583A" stroke-width="2" stroke-linecap="round"><path d="M19 21l3-1.500M26 19l2.500 2M19.500 27l2.500 1.500M26 28l3-2M23.500 23.500l2 1"/></g>',
  forminhatransp: '<circle cx="24" cy="21" r="11" fill="#5A3422"/><g stroke="#8D583A" stroke-width="2" stroke-linecap="round"><path d="M18 15l3-1.500M26 13.500l2.500 1.800M22.500 18l3 .500"/></g><path d="M8 19h32l-5 20a3 3 0 0 1-3 2.300H16A3 3 0 0 1 13 39z" fill="#BFE0F2" opacity=".62"/><path d="M8 19h32l-5 20a3 3 0 0 1-3 2.300H16A3 3 0 0 1 13 39z" fill="none" stroke="#7FB2D0" stroke-width="1.800" stroke-linejoin="round"/><path d="M15.500 20l3 20.500M24 20v20.500M32.500 20l-3 20.500" stroke="#7FB2D0" stroke-width="1.300"/><path d="M12.500 23l2 9" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  amendoim: '<path d="M17 7c7-1 10 4 9 9-1 4 2 6 5 9 5 6 3 16-6 17-8 1-12-5-10-12 1-4-2-6-4-9-4-6-1-13 6-14z" fill="#D9A866"/><path d="M16 13l4 3M21 11l-3 7M22 28l5 4M27 27l-4 8" stroke="#A8733C" stroke-width="1.800" stroke-linecap="round"/>',
  granulado: '<path d="M10 20h28l-3 18a4 4 0 0 1-4 3H17a4 4 0 0 1-4-3z" fill="#F1DEB9"/><g fill="#6A3E27"><rect x="13" y="13" width="9" height="3" rx="1.500" transform="rotate(20 17 14)"/><rect x="21" y="10" width="9" height="3" rx="1.500" transform="rotate(-30 25 11)"/><rect x="27" y="15" width="9" height="3" rx="1.500" transform="rotate(15 31 16)"/><rect x="18" y="16" width="10" height="3" rx="1.500" transform="rotate(-8 23 17)"/></g><ellipse cx="24" cy="20" rx="14" ry="3" fill="#8D583A"/>',
  confete: '<path d="M10 20h28l-3 18a4 4 0 0 1-4 3H17a4 4 0 0 1-4-3z" fill="#F1DEB9"/><circle cx="16" cy="16" r="4.500" fill="#E25555"/><circle cx="25" cy="12" r="4.500" fill="#4C9BE0"/><circle cx="33" cy="16" r="4.500" fill="#F2B63C"/><circle cx="24" cy="19" r="4.500" fill="#59B26B"/>',
  manteiga: '<path d="M7 26l6-10h28l-4 10z" fill="#FBE59A"/><path d="M7 26h30v10H7z" fill="#F3CF5B"/><path d="M37 26l4-10v10l-4 10z" fill="#D9AE35"/>',
  pote: '<rect x="12" y="15" width="24" height="26" rx="5" fill="#7B4A2E"/><rect x="11" y="8" width="26" height="8" rx="2.500" fill="#F7F1E8"/><rect x="12" y="23" width="24" height="10" fill="#F7F1E8"/><path d="M17 28h14" stroke="#CC4B3F" stroke-width="3" stroke-linecap="round"/>',
  acucar: '<path d="M12 12h24l2 28H10z" fill="#F7F1E8"/><path d="M12 12h24l.500 6h-25z" fill="#8FB9E3"/><path d="M17 33q7-11 14 0z" fill="#D9E6F2"/>',
  gas: '<rect x="13" y="14" width="22" height="27" rx="7" fill="#5C88B8"/><rect x="18" y="8" width="12" height="7" rx="2" fill="none" stroke="#45688F" stroke-width="3"/><path d="M24 22c-3 4-4 5-4 7.500a4 4 0 0 0 8 0c0-2.500-1-3.500-4-7.500z" fill="#F2B63C"/>',
  caixa: '<path d="M8 18l16-7 16 7v18l-16 7-16-7z" fill="#CC786D"/><path d="M8 18l16 7 16-7-16-7z" fill="#E5A49B"/><path d="M24 25v18" stroke="#A8564B" stroke-width="2"/><path d="M16 14.500l16 7v7" stroke="#F8E3DE" stroke-width="2.500" fill="none"/>',
  laco: '<path d="M24 22C16 11 7 13 8 21c0 8 9 9 16 3 7 6 16 5 16-3 1-8-8-10-16 1z" fill="#E07F94"/><path d="M23 25l-8 16 5-2 3 4 3-17zM25 25l8 16-5-2-3 4-3-17z" fill="#C9627A"/><circle cx="24" cy="23" r="4" fill="#F2A9B8"/>',
  forminha: '<path d="M9 18h30l-5 21a3 3 0 0 1-3 2H17a3 3 0 0 1-3-2z" fill="#D6B47C"/><path d="M16 18l3 23M24 18v23M32 18l-3 23" stroke="#9F7F4C" stroke-width="2"/><path d="M12 18a12 11 0 0 1 24 0z" fill="#5A3422"/>',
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
export const NOMES_ICONES = { lata: 'Lata', caixinha: 'Caixinha', leitepo: 'Leite em pó', pacote: 'Pacote', coco: 'Coco', garrafa: 'Garrafa', morango: 'Morango', uva: 'Uva', maracuja: 'Maracujá', limao: 'Limão', biscoito: 'Biscoito', minioreo: 'Biscoito mini', leitepofino: 'Leite em pó fino', forminhaflor: 'Forminha flor', forminhatransp: 'Forminha transparente', ...Object.fromEntries(Object.keys(CAIXAS_IC).map((un) => [`caixa${un}`, `Caixa de ${un}`])), amendoim: 'Amendoim', granulado: 'Granulado', confete: 'Confete', manteiga: 'Manteiga', pote: 'Pote', acucar: 'Açúcar', gas: 'Gás', caixa: 'Caixa', laco: 'Laço', forminha: 'Forminha', etiqueta: 'Etiqueta', sacola: 'Sacola' };
export const prodSvg = (icone) => `<svg class="prod-ic" viewBox="0 0 48 48" aria-hidden="true">${P[icone] || P.sacola}</svg>`;
// Escolhe um desenho pelo nome, para quem cadastra não precisar procurar.
export function iconePeloNome(nome, grupo) {
  const n = normal(nome);
  const r = [[/condensado|atum|milho/, 'lata'], [/creme de leite|leite uht|leite integral|suco/, 'caixinha'], [/leite de coco|leite|essencia|oleo|vinho|licor|corante/, 'garrafa'], [/leite em po|ninho/, 'leitepo'], [/nutella|doce de leite|pasta|mel|geleia/, 'pote'], [/coco/, 'coco'], [/morango|cereja/, 'morango'], [/uva/, 'uva'], [/maracuja/, 'maracuja'], [/limao|laranja/, 'limao'], [/oreo|biscoito|bolacha|kit/, 'biscoito'], [/amendoim|castanha|pacoca|nozes|caju/, 'amendoim'], [/granulado/, 'granulado'], [/confete|micanga|bolinha/, 'confete'], [/manteiga|margarina/, 'manteiga'], [/acucar/, 'acucar'], [/gas\b/, 'gas'], [/laco|fita/, 'laco'], [/forminha|forma/, 'forminha'], [/tag|etiqueta|adesivo|cartao/, 'etiqueta'], [/sacola|saco/, 'sacola'], [/caix/, 'caixa']];
  if (/leite em po|leite ninho/.test(n)) return /fino|peneirad/.test(n) ? 'leitepofino' : 'leitepo';
  if (/mini.*(oreo|biscoito|bolacha)/.test(n)) return 'minioreo';
  if (/forminha.*(flor|petala)/.test(n)) return 'forminhaflor';
  if (/forminha.*(transp|acetato|cristal)/.test(n)) return 'forminhatransp';
  const cx = /caix/.test(n) && /\d+/.exec(n); if (cx && P[`caixa${cx[0]}`]) return `caixa${cx[0]}`;
  return (r.find(([re]) => re.test(n)) || [0, grupo === 'encomenda' ? 'caixa' : 'pacote'])[1];
}

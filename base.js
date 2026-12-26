// Peças usadas por todas as telas: formatos, ícones, estado, gravação, janelas e avisos.
import * as C from './calc.js';
import { novoId } from './store.js';
import { bandejaSrc, doce } from './arte.js';
import { CONFIG_PADRAO } from './migrar.js';

export const { num, r2, hoje, iso, normal } = C;
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"'`]/g, (c) => `&#${c.charCodeAt(0)};`);
export const brl = (n) => (Number(n) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const inteiro = (n) => Math.round(Number(n) || 0).toLocaleString('pt-BR');
export const dec = (n) => ((n === null || n === undefined || n === '') ? '' : String(r2(n)).replace('.', ','));
export const decFixo = (n) => ((n === null || n === undefined || n === '') ? '' : r2(n).toFixed(2).replace('.', ','));
export const pISO = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y || 2000, (m || 1) - 1, d || 1); };
export const dataOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
export const diasAte = (s) => Math.round((pISO(s) - pISO(hoje())) / 86400000);
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const maius = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
export const fCurta = (s) => { if (!dataOk(s)) return '—'; const d = pISO(s); return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };
export const fNum = (s) => { if (!dataOk(s)) return '—'; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
export const fLonga = (s) => { if (!dataOk(s)) return '—'; const d = pISO(s); return `${SEMANA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ` de ${d.getFullYear()}` : ''}`; };
export const relativo = (s) => { const n = diasAte(s); return n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : n === -1 ? 'Ontem' : n > 1 ? `Em ${n} dias` : `Há ${-n} dias`; };
const f2 = (n, c = 2) => n.toLocaleString('pt-BR', { maximumFractionDigits: c });
export const fPeso = (g) => (!g ? '—' : g >= 1000 ? `${f2(g / 1000)} kg` : `${Math.round(g)} g`);
// Quantidade na unidade do item: 790 g, 1,2 kg, 500 ml, 12 un.
export const fQtd = (q, un) => { q = num(q); if (un === 'g') return q >= 1000 ? `${f2(q / 1000)} kg` : `${f2(q, 1)} g`; if (un === 'ml') return q >= 1000 ? `${f2(q / 1000)} L` : `${f2(q, 1)} ml`; return `${f2(q, 1)} un`; };
export const pct = (x) => `${Math.round(x * 100)}%`;
export const iniciais = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
export const plural = (n, um, varios) => `${inteiro(n)} ${n === 1 ? um : varios}`;

const IC = (p, w = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
export const I = {
  inicio: IC('<path d="M3 10.500 12 3l9 7.500"/><path d="M5 9.500V20h5v-6h4v6h5V9.500"/>'),
  agenda: IC('<rect x="3" y="4.500" width="18" height="16.500" rx="2.500"/><path d="M3 9.500h18M8 3v3M16 3v3"/>'),
  mercado: IC('<path d="M3 4h2.500l2.300 11.200a1.500 1.500 0 0 0 1.500 1.200h7.900a1.500 1.500 0 0 0 1.500-1.200L20.500 8H6.400"/><circle cx="10" cy="20" r="1.400"/><circle cx="17" cy="20" r="1.400"/>'),
  estoque: IC('<path d="M4 9h16v11H4zM3 5h18v4H3z"/><path d="M9.500 13h5"/>'),
  financeiro: IC('<path d="M4 7.500A2.500 2.500 0 0 1 6.500 5H17v3"/><path d="M4 7.500V18a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H4.500"/><circle cx="16" cy="14" r="1.200" fill="currentColor"/>'),
  clientes: IC('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0"/><path d="M16 4.600a3.500 3.500 0 0 1 0 6.800M18 14.200A6.500 6.500 0 0 1 21.500 20"/>'),
  sabores: IC('<path d="M6.500 11a5.500 5.500 0 0 1 11 0"/><path d="M4.500 11h15l-1.600 8.200a1 1 0 0 1-1 .8H7.100a1 1 0 0 1-1-.8z"/><path d="M9.500 11.500l.5 8M14.500 11.500l-.5 8M12 11.500v8"/>'),
  config: IC('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>'),
  menu: IC('<circle cx="6" cy="6" r="1.700"/><circle cx="18" cy="6" r="1.700"/><circle cx="6" cy="18" r="1.700"/><circle cx="18" cy="18" r="1.700"/><circle cx="12" cy="12" r="1.700"/>'),
  mais: IC('<path d="M12 5v14M5 12h14"/>', 2.2), menos: IC('<path d="M5 12h14"/>', 2.2),
  voltar: IC('<path d="M15 18l-6-6 6-6"/>', 2), prox: IC('<path d="M9 18l6-6-6-6"/>', 2),
  cima: IC('<path d="M6 15l6-6 6 6"/>', 2), baixo: IC('<path d="M6 9l6 6 6-6"/>', 2),
  sol: IC('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/>'),
  lua: IC('<path d="M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z"/>'),
  check: IC('<path d="M5 12.500l4.500 4.500L19 7.500"/>', 3), x: IC('<path d="M6 6l12 12M18 6L6 18"/>', 2),
  lixo: IC('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  lapis: IC('<path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16z"/><path d="M13.500 6.500l4 4"/>'),
  tel: IC('<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
  insta: IC('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.500" cy="6.500" r=".8" fill="currentColor"/>'),
  local: IC('<path d="M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'),
  bolo: IC('<path d="M4 21h16M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7"/><path d="M5 16c2 1.500 4.500 1.500 7 0s5-1.500 7 0M12 12V8"/>'),
  nota: IC('<rect x="5" y="3.500" width="14" height="17" rx="2"/><path d="M8.500 9h7M8.500 13h7M8.500 17h4"/>'),
  copiar: IC('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  caixa: IC('<path d="M3.500 7.500L12 3l8.500 4.500v9L12 21l-8.500-4.500z"/><path d="M3.500 7.500L12 12l8.500-4.500M12 12v9"/>'),
  sair: IC('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>'),
  baixar: IC('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  sinal: IC('<circle cx="12" cy="12" r="8.500"/><path d="M14.800 9.200c-.6-.8-1.600-1.200-2.800-1.200-1.600 0-2.700.8-2.700 2s1 1.700 2.700 2 2.800.8 2.800 2-1.200 2-2.800 2c-1.300 0-2.300-.4-2.900-1.300M12 6.500V8M12 16v1.500"/>'),
  panela: IC('<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 12h2M20 12h2M9 6.500c0-1.500 1.500-1.500 1.500-3M13.500 6.500c0-1.500 1.500-1.500 1.500-3"/>'),
  enrolar: IC('<circle cx="12" cy="12" r="8.500"/><path d="M8.500 9.500l1.500 1M13 7.500l1.500 1.500M15.500 12.500l-1.500 1M9 14.500l1.500 1M12.500 11.500l-1 1.500M13.500 17l1-1.500"/>'),
  moto: IC('<path d="M3 16V7h11v9M14 10h4l3 3v3h-2"/><circle cx="7.500" cy="17" r="2"/><circle cx="16.800" cy="17" r="2"/><path d="M9.500 17h5.300M3 16h2.500"/>'),
  alerta: IC('<path d="M12 4l9 16H3z"/><path d="M12 10v4.500M12 17.300v.2"/>'),
  entrou: IC('<path d="M17 7L7 17M7 9v8h8"/>', 2.2), saiu: IC('<path d="M7 17L17 7M9 7h8v8"/>', 2.2),
  zap: IC('<path d="M4 20l1.300-4A8 8 0 1 1 8.300 18.800z"/><path d="M9 9.500c.3 2.500 2.500 4.800 5 5.200l1.300-1.500-2-1-.9.800c-.8-.4-1.500-1.200-1.900-2l.8-.9-.9-2z"/>'),
  repetir: IC('<path d="M4 11a8 8 0 0 1 13.700-4.700L20 8.500M20 4v4.500h-4.500M20 13a8 8 0 0 1-13.700 4.700L4 15.500M4 20v-4.500h4.500"/>'),
};
export const GOOGLE = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.600 4.800C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.900-2 13.400-5.200l-6.200-5.200C29.2 35.1 26.7 36 24 36c-5.2 0-9.600-3.300-11.300-8l-6.500 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.300c-.8 2.200-2.200 4.200-4.100 5.600l6.200 5.200C37 39.2 44 34 44 24c0-1.300-.1-2.400-.4-3.500z"/></svg>';

export const CORES = {
  'Rosa claro': '#F7C9D2', 'Rosa': '#EE9AB0', 'Rosa escuro': '#D2557A', 'Rosa cromado': '#E8A3B6', 'Lilás': '#C8A8E6', 'Roxo': '#8E5CC2',
  'Azul claro': '#AFD3F2', 'Azul': '#4F86D1', 'Verde claro': '#BFE5C5', 'Verde': '#6FAE7E', 'Amarelo': '#F6DA77', 'Laranja': '#F2A65A',
  'Vermelho': '#D4483E', 'Branco': '#FFFFFF', 'Bege': '#E9D7BD', 'Marrom': '#8A5A3B', 'Dourado': '#D4AF37', 'Prata': '#C9CDD2', 'Preto': '#2B2B2B', 'Transparente': 'transparent',
};
export const corHex = (n) => { const k = Object.keys(CORES).find((c) => normal(c) === normal(n)); return k ? CORES[k] : '#C9B8AA'; };
export const swatch = (n) => { const h = corHex(n); return `<i class="cor${h === 'transparent' ? ' transp' : ''}" style="background:${h}" title="${esc(n)}"></i>`; };
export const swatches = (lista = [], max = 5) => (lista.length ? `<span class="cores">${lista.slice(0, max).map(swatch).join('')}</span>` : '');

/* ---------- Estado ---------- */
export const S = { clientes: [], categorias: [], sabores: [], encomendas: [], caixinhas: [], produtos: [], lotes: [], movimentos: [], config: [], prontos: new Set(), daNuvem: new Set(), user: null, cli: {}, cat: {}, sab: {}, prod: {}, cx: {}, pers: {}, conf: { ...CONFIG_PADRAO } };
export const UI = { buscaCli: '', buscaSab: '', buscaItem: '', abaSab: 'sabores', abaMerc: 'lista', abaFin: 'mes', calMes: null, calSel: hoje(), ano: new Date().getFullYear(), mes: hoje().slice(0, 7), navs: 0 };
export const amb = { store: null, render() {} };

const mapa = (l) => Object.fromEntries(l.map((x) => [x.id, x]));
let memo = new Map();
export const ctx = () => S.ctx;
export function indexar() {
  S.cli = mapa(S.clientes); S.cat = mapa(S.categorias); S.sab = mapa(S.sabores); S.prod = mapa(S.produtos); S.cx = mapa(S.caixinhas); S.pers = mapa(S.config.filter((c) => c.tipo === 'pers'));
  S.conf = { ...CONFIG_PADRAO, ...(S.config.find((c) => c.id === 'app') || {}) };
  S.ctx = { cat: S.cat, sab: S.sab, prod: S.prod, lotes: S.lotes, movs: S.movimentos, encomendas: S.encomendas };
  S.ctx.plano = C.planejar(S.ctx);
  memo = new Map();
}
export const contas = (e) => { if (!memo.has(e)) memo.set(e, C.contas(e, S.ctx)); return memo.get(e); };
export const nomeCli = (e) => S.cli[e.clienteId]?.nome || e.clienteNome || 'Sem cliente';
export const titulo = (e) => e.titulo || nomeCli(e);
export const catsOrdenadas = () => [...S.categorias].sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999) || String(a.nome).localeCompare(b.nome));
export const persOrdenadas = () => Object.values(S.pers).sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999) || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
export const porNome = (a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR');
export const produtosDe = (grupo) => S.produtos.filter((p) => !grupo || (p.grupo === 'encomenda' ? 'encomenda' : 'doce') === grupo).sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999) || porNome(a, b));
export const encsAbertas = () => S.encomendas.filter((e) => !e.entregue).sort(C.porEntrega);

/* ---------- Gravação ---------- */
export const por = (c, d, id = novoId()) => ({ op: 'por', c, id, d: { ...d, criadoEm: new Date().toISOString() } });
export const mudar = (c, id, d) => ({ op: 'mudar', c, id, d: c === 'lotes' ? d : { ...d, editadoEm: new Date().toISOString() } });
export const apagar = (c, id) => ({ op: 'apagar', c, id });
export const gravar = (...ops) => { const l = ops.flat(3).filter(Boolean); return l.length ? amb.store.gravar(l, falha) : Promise.resolve(); };
export function falha(e) { console.error(e); aviso(e?.code === 'permission-denied' ? 'Sem permissão para salvar. Entre de novo.' : 'Não deu para salvar. Tente de novo.', true); }

/* ---------- Avisos ---------- */
let tAviso;
export function aviso(txt, ruim = false) {
  const el = $('#aviso'); el.textContent = txt; el.classList.toggle('ruim', ruim); el.classList.add('on');
  clearTimeout(tAviso); tAviso = setTimeout(() => el.classList.remove('on'), ruim ? 4200 : 2400);
}

/* ---------- Janelas (folha que sobe no celular) ---------- */
let volta = [];
export function abrirModal({ titulo: tit, corpo = '', pe = '', peq = false, classe = '' }) {
  const fundo = document.createElement('div');
  fundo.className = 'fundo-modal';
  fundo.innerHTML = `<div class="modal${peq ? ' peq' : ''} ${classe}" role="dialog" aria-modal="true" aria-label="${esc(tit)}" tabindex="-1">
    <div class="modal-topo"><h2>${esc(tit)}</h2><button type="button" class="icone-btn" data-m="fechar" aria-label="Fechar">${I.x}</button></div>
    <div class="modal-corpo">${corpo}</div>${pe ? `<div class="modal-pe">${pe}</div>` : ''}</div>`;
  volta.push(document.activeElement);
  $('#camada').appendChild(fundo);
  document.body.classList.add('com-modal');
  let aberto = true;
  fundo.fechar = () => {
    if (!aberto) return; aberto = false; fundo.remove(); fundo.aoFechar?.();
    if (!$('#camada').children.length) document.body.classList.remove('com-modal');
    const v = volta.pop(); if (v?.isConnected) v.focus?.({ preventScroll: true });
  };
  let fora = false;
  fundo.addEventListener('pointerdown', (ev) => { fora = ev.target === fundo; });
  fundo.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-m="fechar"]')) return fundo.fechar();
    if (ev.target === fundo && fora) { if (fundo.mexeu) { confirmar('O que você preencheu ainda não foi salvo.', 'Sair sem salvar').then((ok) => ok && fundo.fechar()); } else fundo.fechar(); }
  });
  $('.modal', fundo).focus({ preventScroll: true });
  return fundo;
}
document.addEventListener('keydown', (ev) => {
  const ult = $('#camada')?.lastElementChild; if (!ult) return;
  if (ev.key === 'Escape') { if (ult.mexeu) confirmar('O que você preencheu ainda não foi salvo.', 'Sair sem salvar').then((ok) => ok && ult.fechar()); else ult.fechar(); }
  if (ev.key === 'Tab') { // o foco não sai da janela aberta
    const f = $$('button,a[href],input,select,textarea,summary', ult).filter((x) => !x.disabled && x.offsetParent); if (!f.length) return;
    const a = document.activeElement;
    if (ev.shiftKey && (a === f[0] || !ult.contains(a))) { ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && (a === f[f.length - 1] || !ult.contains(a))) { ev.preventDefault(); f[0].focus(); }
  }
});
// msg já vem com esc() em tudo que é dado.
export function confirmar(msg, ok = 'Confirmar', { perigo = true, titulo: tit = 'Tem certeza?' } = {}) {
  return new Promise((res) => {
    const m = abrirModal({ titulo: tit, peq: true, corpo: `<p class="pergunta">${msg}</p>`, pe: `<button type="button" class="btn" data-m="fechar">Voltar</button><span class="resumo"></span><button type="button" class="btn ${perigo ? 'vermelho' : 'prim'}" data-m="ok">${esc(ok)}</button>` });
    let deu = false;
    m.addEventListener('click', (ev) => { if (ev.target.closest('[data-m="ok"]')) { deu = true; m.fechar(); } });
    m.aoFechar = () => res(deu);
    $('[data-m="ok"]', m).focus();
  });
}
// Botão de salvar: trava enquanto grava, para dois toques não gravarem duas vezes.
export async function travado(b, fn) { if (b?.disabled) return; if (b) b.disabled = true; try { await fn(); } catch (e) { falha(e); } finally { if (b?.isConnected) b.disabled = false; } }

/* ---------- Pedaços ---------- */
export const vazio = (tit, txt, botao = '', nome = 'Tradicional') => `<div class="vazio"><div class="trio">${doce('Ninho')}${doce(nome)}${doce('Morango')}</div><strong>${esc(tit)}</strong><p>${esc(txt)}</p>${botao}</div>`;
export const segs = (acao, atual, ops) => `<div class="segs" role="tablist">${ops.map(([v, t, n]) => `<button type="button" role="tab" data-acao="${acao}" data-v="${v}" aria-selected="${v === atual}">${esc(t)}${n !== undefined && n !== '' ? `<i>${n}</i>` : ''}</button>`).join('')}</div>`;
export const passo = (chave, i, valor, rot) => `<span class="passo"><button type="button" data-m="${chave}-menos" data-i="${esc(i)}" aria-label="Menos ${esc(rot)}">${I.menos}</button><b>${esc(valor)}</b><button type="button" data-m="${chave}-mais" data-i="${esc(i)}" aria-label="Mais ${esc(rot)}">${I.mais}</button></span>`;
export const campo = (id, rot, html, ajuda = '') => `<div class="campo"><label for="${id}">${rot}</label>${html}${ajuda ? `<span class="ajuda">${ajuda}</span>` : ''}</div>`;
export const inpR$ = (id, v, extra = '') => `<span class="reais"><i>R$</i><input id="${id}" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${esc(v)}" ${extra}></span>`;
export function historico(hist) {
  if (!hist || hist.length < 2) return '';
  const agora = [...hist].filter((h) => h.desde <= hoje()).pop();
  return `<details class="hist"><summary>Preços anteriores</summary><ul>${[...hist].reverse().map((h) => `<li class="${h === agora ? 'atual' : ''}"><span>desde ${fNum(h.desde)}</span><b>${brl(h.valor)}</b></li>`).join('')}</ul></details>`;
}
export function bandeja(e, colunas = 7, fileiras = 2) {
  const l = C.linhasDoces(e, S.cat); if (!l.length) return '';
  const src = bandejaSrc(l, (e.cores || []).map(corHex), colunas, fileiras);
  return src ? `<img class="bandeja" src="${src}" alt="">` : '';
}
export function encCard(e, mostrarLucro = false) {
  const c = contas(e), n = diasAte(e.dataEntrega), d = pISO(e.dataEntrega);
  const cls = e.entregue ? 'feita' : n < 0 ? 'atrasada' : n === 0 ? 'hoje' : '';
  const quando = e.entregue ? (c.quitada || !c.venda ? 'entregue' : `<span class="falta">falta ${brl(c.aReceber)}</span>`) : n < 0 ? '<span class="vermelho-t">atrasada</span>' : relativo(e.dataEntrega).toLowerCase();
  const nomes = [...new Set(C.linhasDoces(e, S.cat).sort((a, b) => b.qtd - a.qtd).map((x) => x.nome))].slice(0, 3);
  return `<a class="enc ${cls}" href="#/encomenda/${esc(e.id)}">
    <div class="dia"><b>${d.getDate()}</b><small>${MESES[d.getMonth()].slice(0, 3)}</small></div>
    <div class="meio"><strong>${esc(titulo(e))}</strong><span>${nomes.length ? `<span class="pilha">${nomes.map((x) => doce(x)).join('')}</span>` : ''}${plural(c.qtd, 'doce', 'doces')}</span>${e.entregue ? '' : `<span class="mini-prog"><i style="width:${c.total ? (c.feitas / c.total) * 100 : 0}%"></i></span>`}</div>
    <div class="dir"><b>${brl(c.venda)}</b><small>${mostrarLucro && !c.incompleto ? `<span class="verde-t">lucro ${brl(c.lucro)}</span>` : quando}</small></div></a>`;
}

export const temaAtual = () => (document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro');
export function aplicarTema(t) {
  document.documentElement.dataset.tema = t;
  try { localStorage.setItem('eclipse-tema', t); } catch {}
  $('meta[name="theme-color"]').content = t === 'escuro' ? '#16100D' : '#FBF6F1';
  $$('[data-acao="tema"]').forEach((b) => { b.innerHTML = t === 'escuro' ? I.sol : I.lua; b.setAttribute('aria-label', t === 'escuro' ? 'Usar modo claro' : 'Usar modo escuro'); });
  $$('img[data-logo]').forEach((im) => { im.src = t === 'escuro' ? 'img/logo-escuro.png' : 'img/logo.png'; });
}
export async function copiar(txt) {
  try { await navigator.clipboard.writeText(txt); return true; } catch {
    const t = document.createElement('textarea'); t.value = txt; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove(); return ok;
  }
}
export const linkZap = (tel, txt = '') => { const n = String(tel || '').replace(/\D/g, ''); if (n.length < 10) return ''; return `https://wa.me/${n.length <= 11 ? '55' + n : n}${txt ? `?text=${encodeURIComponent(txt)}` : ''}`; };

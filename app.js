// Eclipse Brigadeiros — encomendas, clientes, sabores, agenda e vendas.
import { abrirStore, MODO_NUVEM } from './store.js';
import { montarSeed } from './seed.js';

/* ================= Utilidades ================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const num = (v) => {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  const s = String(v ?? '').trim().replace(/\s|R\$/g, '');
  if (!s) return 0;
  const t = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s;
  const n = parseFloat(t);
  return isFinite(n) ? n : 0;
};
const brl = (n) => (Number(n) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dec = (n) => (n === null || n === undefined || n === '') ? '' : String(r2(n)).replace('.', ',');
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hoje = () => iso(new Date());
const pISO = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const diasAte = (s) => Math.round((pISO(s) - pISO(hoje())) / 86400000);
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const fCurta = (s) => { if (!s) return '—'; const d = pISO(s); return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };
const fNum = (s) => { if (!s) return '—'; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
const fLonga = (s, comAno) => {
  if (!s) return '—';
  const d = pISO(s);
  const ano = (comAno || d.getFullYear() !== new Date().getFullYear()) ? ` de ${d.getFullYear()}` : '';
  return `${SEMANA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}${ano}`;
};
const relativo = (s) => {
  const n = diasAte(s);
  if (n === 0) return 'Hoje';
  if (n === 1) return 'Amanhã';
  if (n === -1) return 'Ontem';
  return n > 1 ? `em ${n} dias` : `há ${-n} dias`;
};
const fPeso = (g) => !g ? '—' : g >= 1000 ? `${(g / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} kg` : `${Math.round(g)} g`;
const pct = (x) => `${Math.round(x * 100)}%`;
const iniciais = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
const normal = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const IC = (p, w = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  casa: IC('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>'),
  agenda: IC('<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 3v3M16 3v3"/>'),
  vendas: IC('<path d="M3 20.5h18"/><rect x="5" y="11" width="3" height="6.5" rx="1"/><rect x="10.5" y="5.5" width="3" height="12" rx="1"/><rect x="16" y="8.5" width="3" height="9" rx="1"/>'),
  clientes: IC('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2A6.5 6.5 0 0 1 21.5 20"/>'),
  sabores: IC('<path d="M6.5 11a5.5 5.5 0 0 1 11 0"/><path d="M4.5 11h15l-1.6 8.2a1 1 0 0 1-1 .8H7.1a1 1 0 0 1-1-.8z"/><path d="M9.5 11.5l.5 8M14.5 11.5l-.5 8M12 11.5v8"/>'),
  mais: IC('<path d="M12 5v14M5 12h14"/>', 2.2),
  voltar: IC('<path d="M15 18l-6-6 6-6"/>', 2),
  prox: IC('<path d="M9 18l6-6-6-6"/>', 2),
  sol: IC('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  lua: IC('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  check: IC('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 3),
  x: IC('<path d="M6 6l12 12M18 6L6 18"/>', 2),
  lixo: IC('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  lapis: IC('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  tel: IC('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
  insta: IC('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>'),
  local: IC('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  bolo: IC('<path d="M4 21h16M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7"/><path d="M5 16c2 1.5 4.5 1.5 7 0s5-1.5 7 0M12 12V8"/>'),
  nota: IC('<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/>'),
  copiar: IC('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  caixa: IC('<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>'),
  desfazer: IC('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  sair: IC('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>'),
  baixar: IC('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
};
const GOOGLE = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

const CORES = {
  'Rosa claro': '#F7C9D2', 'Rosa': '#EE9AB0', 'Rosa escuro': '#D2557A', 'Rosa cromado': '#E8A3B6', 'Lilás': '#C8A8E6', 'Roxo': '#8E5CC2',
  'Azul claro': '#AFD3F2', 'Azul': '#4F86D1', 'Verde claro': '#BFE5C5', 'Verde': '#6FAE7E', 'Amarelo': '#F6DA77', 'Laranja': '#F2A65A',
  'Vermelho': '#D4483E', 'Branco': '#FFFFFF', 'Bege': '#E9D7BD', 'Marrom': '#8A5A3B', 'Dourado': '#D4AF37', 'Prata': '#C9CDD2', 'Preto': '#2B2B2B', 'Transparente': 'transparent',
};
const corHex = (n) => { const k = Object.keys(CORES).find((k) => normal(k) === normal(n)); return k ? CORES[k] : '#C9B8AA'; };
const swatch = (n) => { const h = corHex(n); return `<i class="cor${h === 'transparent' ? ' transp' : ''}" style="background:${h}" title="${esc(n)}"></i>`; };
const swatches = (lista = [], max = 5) => lista.length ? `<span class="cores">${lista.slice(0, max).map(swatch).join('')}</span>` : '';

const TIPOS = ['Cento de doces', 'Caixinhas', 'Lembrancinhas', 'Festa', 'Outro'];
const ETAPAS_PADRAO = ['Orçamento enviado', 'Sinal recebido', 'Compra dos ingredientes', 'Produção das massas', 'Enrolar e decorar', 'Embalagem', 'Entrega'];
const PAG = { pendente: ['Pagamento pendente', 'alerta'], sinal: ['Sinal pago', 'ouro'], pago: ['Pago', 'verde'] };

/* ================= Estado ================= */
const S = { clientes: [], categorias: [], sabores: [], encomendas: [], prontos: new Set(), user: null, cli: {}, cat: {}, sab: {} };
const UI = { buscaCli: '', abaSab: 'sabores', calMes: null, calSel: hoje(), ano: new Date().getFullYear(), navs: 0 };
let store;

function indexar() {
  S.cli = Object.fromEntries(S.clientes.map((c) => [c.id, c]));
  S.cat = Object.fromEntries(S.categorias.map((c) => [c.id, c]));
  S.sab = Object.fromEntries(S.sabores.map((s) => [s.id, s]));
}

// Valor que vale numa data, num histórico [{valor, desde}]. Se a data é anterior a tudo, usa o mais antigo.
function vigente(hist, data) {
  if (!hist || !hist.length) return null;
  const ord = [...hist].sort((a, b) => a.desde.localeCompare(b.desde));
  let v = ord[0];
  for (const h of ord) { if (h.desde <= (data || hoje())) v = h; else break; }
  return v.valor;
}
const atual = (hist) => { if (!hist || !hist.length) return null; const ord = [...hist].sort((a, b) => a.desde.localeCompare(b.desde)); return ord.filter((h) => h.desde <= hoje()).pop() || ord[0]; };
const catsOrdenadas = () => [...S.categorias].sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999) || a.nome.localeCompare(b.nome));
const precoCat = (catId, data) => vigente(S.cat[catId]?.precos, data);
const custoSab = (s, data) => vigente(s?.custos, data);

const nomeCli = (e) => S.cli[e.clienteId]?.nome || e.clienteNome || 'Sem cliente';
const titulo = (e) => e.titulo || nomeCli(e);

function contas(e) {
  const itens = e.itens || [], extras = e.extras || [], reais = e.custosReais || [];
  let qtd = 0, peso = 0, vendaItens = 0, custoItens = 0;
  for (const i of itens) {
    const q = num(i.qtd);
    qtd += q; peso += q * num(i.pesoG); vendaItens += q * num(i.precoUnit); custoItens += q * num(i.custoUnit);
  }
  const extrasCusto = extras.reduce((a, x) => a + num(x.custo), 0);
  const extrasCobrado = extras.reduce((a, x) => a + num(x.cobrado), 0);
  const desconto = num(e.desconto);
  const venda = r2(vendaItens + extrasCobrado - desconto);
  const custoEst = r2(custoItens + extrasCusto);
  const custoReal = r2(reais.reduce((a, x) => a + num(x.valor), 0));
  const temReal = reais.length > 0;
  const custo = temReal ? custoReal : custoEst;
  const lucro = r2(venda - custo);
  const et = e.etapas || [];
  return {
    qtd, peso, vendaItens: r2(vendaItens), custoItens: r2(custoItens), extrasCusto: r2(extrasCusto), extrasCobrado: r2(extrasCobrado), desconto,
    venda, custoEst, custoReal, temReal, custo, lucro, margem: venda > 0 ? lucro / venda : 0,
    feitas: et.filter((x) => x.feito).length, total: et.length, semCusto: itens.some((i) => !num(i.custoUnit)),
  };
}
const porEntrega = (a, b) => (a.dataEntrega || '').localeCompare(b.dataEntrega || '') || (a.horaEntrega || '').localeCompare(b.horaEntrega || '');

/* ================= Avisos e modais ================= */
let tAviso;
function aviso(txt) {
  const el = $('#aviso'); el.textContent = txt; el.classList.add('on');
  clearTimeout(tAviso); tAviso = setTimeout(() => el.classList.remove('on'), 2200);
}
function falha(e) { console.error(e); aviso('Não deu para salvar. Tente de novo.'); }

function abrirModal({ titulo: tit, corpo, pe = '', peq = false }) {
  const fundo = document.createElement('div');
  fundo.className = 'fundo-modal';
  fundo.innerHTML = `<div class="modal${peq ? ' peq' : ''}" role="dialog" aria-modal="true" aria-label="${esc(tit)}">
    <div class="modal-topo"><h2>${esc(tit)}</h2><button class="icone-btn" data-m="fechar" aria-label="Fechar">${I.x}</button></div>
    <div class="modal-corpo">${corpo}</div>${pe ? `<div class="modal-pe">${pe}</div>` : ''}</div>`;
  $('#camada').appendChild(fundo);
  document.body.style.overflow = 'hidden';
  const fechar = () => { fundo.remove(); if (!$('#camada').children.length) document.body.style.overflow = ''; };
  fundo.addEventListener('mousedown', (ev) => { if (ev.target === fundo) fundo.dataset.fora = '1'; });
  fundo.addEventListener('click', (ev) => {
    if ((ev.target === fundo && fundo.dataset.fora) || ev.target.closest('[data-m="fechar"]')) fechar();
    delete fundo.dataset.fora;
  });
  fundo.fechar = fechar;
  return fundo;
}
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { const ult = $('#camada').lastElementChild; if (ult) ult.fechar(); }
});

function confirmar(msg, ok = 'Confirmar', perigo = true) {
  return new Promise((res) => {
    const m = abrirModal({
      titulo: 'Tem certeza?', peq: true,
      corpo: `<p style="margin:0 0 6px">${msg}</p>`,
      pe: `<span class="resumo"></span><button class="btn" data-m="fechar">Cancelar</button><button class="btn ${perigo ? 'prim' : 'ouro'}" data-m="ok">${esc(ok)}</button>`,
    });
    let deu = false;
    m.addEventListener('click', (ev) => { if (ev.target.closest('[data-m="ok"]')) { deu = true; m.fechar(); res(true); } });
    new MutationObserver((_, o) => { if (!m.isConnected) { o.disconnect(); if (!deu) res(false); } }).observe($('#camada'), { childList: true });
  });
}

/* ================= Tema ================= */
function temaAtual() { return document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro'; }
function aplicarTema(t) {
  document.documentElement.dataset.tema = t;
  try { localStorage.setItem('eclipse-tema', t); } catch {}
  $('meta[name="theme-color"]').content = t === 'escuro' ? '#16100D' : '#FBF6F1';
  $$('[data-acao="tema"]').forEach((b) => { b.innerHTML = t === 'escuro' ? I.sol : I.lua; b.title = t === 'escuro' ? 'Modo claro' : 'Modo escuro'; });
  $$('img[data-logo]').forEach((im) => { im.src = t === 'escuro' ? 'img/logo-escuro.png' : 'img/logo.png'; });
}

/* ================= Entrada ================= */
function telaEntrar(erro = '') {
  const t = temaAtual();
  $('#app').innerHTML = `<div class="entrar"><div class="entrar-card">
    <img class="logo" data-logo src="img/${t === 'escuro' ? 'logo-escuro' : 'logo'}.png" alt="Eclipse Brigadeiros">
    <p>Encomendas, clientes e sabores num lugar só.</p>
    <button class="btn-google" data-acao="entrar">${GOOGLE} Entrar com Google</button>
    ${erro ? `<p class="erro">${esc(erro)}</p>` : ''}
  </div></div>`;
}

/* ================= Casca ================= */
const NAV = [
  ['inicio', 'Início', I.casa], ['agenda', 'Agenda', I.agenda], ['vendas', 'Vendas', I.vendas], ['clientes', 'Clientes', I.clientes], ['sabores', 'Sabores', I.sabores],
];
function montarCasca() {
  const t = temaAtual();
  const u = S.user || {};
  const av = u.photoURL ? `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : esc(iniciais(u.displayName || u.email));
  $('#app').innerHTML = `<div class="casca">
    <nav class="lateral" aria-label="Menu">
      <img class="logo" data-logo src="img/${t === 'escuro' ? 'logo-escuro' : 'logo'}.png" alt="Eclipse Brigadeiros">
      ${NAV.map(([k, n, ic]) => `<a href="#/${k === 'inicio' ? '' : k}" data-nav="${k}">${ic}${n}</a>`).join('')}
      <button class="btn prim" data-acao="nova-enc">${I.mais} Nova encomenda</button>
      <div class="rodape">
        <button class="icone-btn" data-acao="tema"></button>
        ${MODO_NUVEM ? `<button class="btn peq" data-acao="sair">${I.sair} Sair</button>` : '<span class="selo-teste" title="Os dados ficam só neste aparelho até ligar o Firebase">Modo teste</span>'}
      </div>
    </nav>
    <div class="principal">
      <header class="topo">
        <a class="marca" href="#/"><img src="img/lua.png" alt=""><span><b>ECLIPSE</b><small>BRIGADEIROS</small></span></a>
        <div class="acoes">
          ${MODO_NUVEM ? '' : '<span class="selo-teste" title="Os dados ficam só neste aparelho até ligar o Firebase">Modo teste</span>'}
          <button class="icone-btn" data-acao="tema"></button>
          ${MODO_NUVEM ? `<button class="avatar" data-acao="menu-eu" aria-label="Conta">${av}</button>` : ''}
        </div>
      </header>
      <main class="conteudo" id="conteudo"></main>
    </div>
    <nav class="abas-baixo" aria-label="Abas">${NAV.map(([k, n, ic]) => `<a href="#/${k === 'inicio' ? '' : k}" data-nav="${k}">${ic}<span>${n}</span></a>`).join('')}</nav>
    <button class="fab" data-acao="nova-enc">${I.mais} Encomenda</button>
  </div>`;
  aplicarTema(t);
}

/* ================= Rotas ================= */
function rota() {
  const h = location.hash.replace(/^#\/?/, '');
  const [p, id] = h.split('/');
  return { p: p || 'inicio', id: id ? decodeURIComponent(id) : '' };
}
window.addEventListener('hashchange', () => { UI.navs++; render(); window.scrollTo(0, 0); });

function render() {
  const cont = $('#conteudo');
  if (!cont) return;
  if (S.prontos.size < 4) { cont.innerHTML = '<div class="carregando" style="min-height:50vh"><img src="img/lua.png" alt="" class="lua-gira"></div>'; return; }
  const r = rota();
  const vistas = { inicio: vInicio, agenda: vAgenda, vendas: vVendas, clientes: vClientes, cliente: vCliente, sabores: vSabores, encomenda: vEncomenda };
  cont.innerHTML = (vistas[r.p] || vInicio)(r.id);
  const aba = { encomenda: 'inicio', cliente: 'clientes' }[r.p] || r.p;
  $$('[data-nav]').forEach((a) => { if (a.dataset.nav === aba) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}
function voltar(padrao) { if (UI.navs > 0) history.back(); else location.hash = padrao; }

/* ================= Pedaços ================= */
function encCard(e, mostrarLucro = false) {
  const c = contas(e);
  const n = diasAte(e.dataEntrega);
  const cls = e.entregue ? 'feita' : n < 0 ? 'atrasada' : n === 0 ? 'hoje' : '';
  const d = pISO(e.dataEntrega);
  const prog = c.total ? `<span class="mini-prog" title="${c.feitas} de ${c.total} etapas"><i style="width:${(c.feitas / c.total) * 100}%"></i></span>` : '';
  const quando = e.entregue ? 'entregue' : n < 0 ? `<span class="falta">atrasada</span>` : relativo(e.dataEntrega);
  return `<a class="enc ${cls}" href="#/encomenda/${encodeURIComponent(e.id)}">
    <div class="dia"><b>${d.getDate()}</b><small>${MESES[d.getMonth()].slice(0, 3)}</small></div>
    <div class="meio"><strong>${esc(titulo(e))}</strong>
      <span>${c.qtd} doces${e.horaEntrega ? ` · ${esc(e.horaEntrega)}` : ''} ${swatches(e.cores, 4)} ${e.entregue ? '' : prog}</span></div>
    <div class="dir"><b>${brl(c.venda)}</b><small class="suave">${mostrarLucro ? `<span style="color:var(--verde)">lucro ${brl(c.lucro)}</span>` : quando}</small></div>
  </a>`;
}
function vazio(tit, txt, botao = '') {
  return `<div class="vazio"><img src="img/brigadeiro.png" alt=""><strong>${tit}</strong><p>${txt}</p>${botao}</div>`;
}

/* ================= Início ================= */
function vInicio() {
  const h = new Date().getHours();
  const saud = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const nome = S.user?.displayName && MODO_NUVEM ? `, ${esc(S.user.displayName.split(' ')[0])}` : '';
  const pend = S.encomendas.filter((e) => !e.entregue).sort(porEntrega);
  const prox = pend.find((e) => e.dataEntrega >= hoje()) || pend[0];
  const resto = pend.filter((e) => e !== prox);
  const mes = hoje().slice(0, 7);
  const doMes = S.encomendas.filter((e) => e.entregue && (e.dataEntrega || '').startsWith(mes)).map(contas);
  const fat = doMes.reduce((a, c) => a + c.venda, 0), luc = doMes.reduce((a, c) => a + c.lucro, 0), doces = doMes.reduce((a, c) => a + c.qtd, 0);

  let heroi = '';
  if (prox) {
    const c = contas(prox);
    const n = diasAte(prox.dataEntrega);
    heroi = `<a class="heroi" href="#/encomenda/${encodeURIComponent(prox.id)}">
      <img class="lua-fundo" src="img/lua.png" alt="">
      <div class="rotulo">${n < 0 ? 'Atrasada' : 'Próxima entrega'}</div>
      <h2>${esc(titulo(prox))}</h2>
      <div class="quando">${relativo(prox.dataEntrega)} · ${fLonga(prox.dataEntrega)}${prox.horaEntrega ? ` às ${esc(prox.horaEntrega)}` : ''}</div>
      <div class="infos">
        <span><b>${c.qtd}</b> doces</span>
        ${c.peso ? `<span><b>${fPeso(c.peso)}</b> de massa</span>` : ''}
        <span><b>${brl(c.venda)}</b></span>
        ${prox.cores?.length ? `<span>${swatches(prox.cores, 6)}</span>` : ''}
      </div>
      ${c.total ? `<div class="prog"><div class="barra"><i style="width:${(c.feitas / c.total) * 100}%"></i></div>
        <div class="prog-txt"><span>${(prox.etapas.find((x) => !x.feito) || {}).nome ? `Agora: ${esc(prox.etapas.find((x) => !x.feito).nome)}` : 'Tudo pronto'}</span><span>${c.feitas}/${c.total}</span></div></div>` : ''}
    </a>`;
  } else {
    heroi = vazio('Nenhuma encomenda a entregar', 'Quando chegar um pedido, crie a encomenda e ela aparece aqui.', `<button class="btn prim" data-acao="nova-enc">${I.mais} Nova encomenda</button>`);
  }

  return `<div class="cabeca"><div><h1>${saud}${nome}</h1><div class="sub">${fLonga(hoje())}</div></div></div>
    ${heroi}
    ${resto.length ? `<h2 class="secao">A entregar <span class="cont">${pend.length} encomenda${pend.length > 1 ? 's' : ''}</span></h2><div class="lista">${resto.map((e) => encCard(e)).join('')}</div>` : ''}
    <h2 class="secao">${MESES[new Date().getMonth()][0].toUpperCase() + MESES[new Date().getMonth()].slice(1)} <span class="cont">entregues no mês</span></h2>
    <div class="stats">
      <div class="stat"><small>Faturado</small><b>${brl(fat)}</b></div>
      <div class="stat lucro"><small>Lucro</small><b>${brl(luc)}</b></div>
      <div class="stat"><small>Doces</small><b>${doces.toLocaleString('pt-BR')}</b></div>
    </div>`;
}

/* ================= Encomenda (detalhe) ================= */
function vEncomenda(id) {
  const e = S.encomendas.find((x) => x.id === id);
  if (!e) return `<a class="voltar" href="#/">${I.voltar} Início</a>${vazio('Encomenda não encontrada', 'Ela pode ter sido apagada.')}`;
  const c = contas(e);
  const n = diasAte(e.dataEntrega);
  const cli = S.cli[e.clienteId];
  const [pagTxt, pagCls] = PAG[e.pagamento || 'pendente'];
  const selos = [
    e.entregue ? `<span class="selo ouro">${I.caixa.replace('<svg', '<svg width="13" height="13"')} Entregue ${e.entregueEm ? fCurta(e.entregueEm) : ''}</span>`
      : n < 0 ? `<span class="selo alerta">Atrasada ${-n} dia${n < -1 ? 's' : ''}</span>` : `<span class="selo rosa">${relativo(e.dataEntrega)}</span>`,
    `<span class="selo ${pagCls}">${pagTxt}${e.pagamento === 'sinal' && num(e.valorSinal) ? ` · ${brl(e.valorSinal)}` : ''}</span>`,
    e.tipo ? `<span class="selo">${esc(e.tipo)}</span>` : '',
  ].join('');

  const linhas = (e.itens || []).map((i) => `<tr>
      <td>${esc(i.nome)}<small>${esc(i.categoriaNome || '')}${num(i.pesoG) ? ` · ${num(i.pesoG)} g cada` : ''}</small></td>
      <td class="d">${num(i.qtd)}</td>
      <td class="d">${num(i.pesoG) ? fPeso(num(i.qtd) * num(i.pesoG)) : '—'}</td>
      <td class="d">${brl(num(i.qtd) * num(i.precoUnit))}<small>${brl(i.precoUnit)}/un</small></td>
    </tr>`).join('');

  const etapas = (e.etapas || []).map((x, i) => `<li class="${x.feito ? 'ok' : ''}">
      <button class="marca-btn" data-acao="etapa" data-i="${i}" aria-label="${x.feito ? 'Desmarcar' : 'Marcar'} ${esc(x.nome)}">${I.check}</button>
      <span class="nome">${esc(x.nome)}${x.feito && x.em ? ` <small>· ${fCurta(x.em)}</small>` : ''}</span>
      <button class="x-btn" data-acao="etapa-del" data-i="${i}" aria-label="Tirar etapa">${I.x}</button></li>`).join('');

  const reais = (e.custosReais || []).map((x, i) => `<li><span class="nome">${esc(x.desc || 'Custo')}<small>${fNum(x.data)}</small></span><b>${brl(x.valor)}</b>
      <button class="x-btn" data-acao="custo-del" data-i="${i}" aria-label="Apagar custo">${I.x}</button></li>`).join('');

  const extras = (e.extras || []).map((x) => `<div><span>${esc(x.desc || 'Extra')}${num(x.custo) ? ` <small class="suave">(custo ${brl(x.custo)})</small>` : ''}</span><span>${num(x.cobrado) ? brl(x.cobrado) : '—'}</span></div>`).join('');

  return `<a class="voltar" href="#/" data-acao="voltar" data-padrao="#/">${I.voltar} Voltar</a>
    <div class="det-topo">
      <h1>${esc(titulo(e))}</h1>
      <div class="selos">${selos}</div>
    </div>

    <div class="card">
      <div class="info-grade">
        <div><small>Entrega</small><span>${fLonga(e.dataEntrega)}${e.horaEntrega ? ` · ${esc(e.horaEntrega)}` : ''}</span></div>
        <div><small>Recebida em</small><span>${fNum(e.dataRecebida)}</span></div>
        <div><small>Cliente</small><span>${cli ? `<a href="#/cliente/${encodeURIComponent(cli.id)}" style="color:var(--rosa-ink);text-decoration:none">${esc(cli.nome)}</a>` : esc(nomeCli(e))}</span></div>
        <div><small>Doces</small><span>${c.qtd}${c.peso ? ` · ${fPeso(c.peso)}` : ''}</span></div>
        ${e.cores?.length ? `<div style="grid-column:1/-1"><small>Cores</small><div class="chips-cor">${e.cores.map((k) => `<span>${swatch(k)}${esc(k)}</span>`).join('')}</div></div>` : ''}
        ${e.obs ? `<div style="grid-column:1/-1"><small>Observações</small><span style="font-weight:500;white-space:pre-wrap">${esc(e.obs)}</span></div>` : ''}
      </div>
      <div class="linha-btns" style="margin-top:16px">
        <button class="btn peq" data-acao="enc-editar">${I.lapis} Editar</button>
        ${e.entregue ? `<button class="btn peq" data-acao="enc-desfazer">${I.desfazer} Desfazer entrega</button>` : `<button class="btn peq ouro" data-acao="enc-entregar">${I.caixa} Marcar entregue</button>`}
        <button class="btn peq" data-acao="enc-repetir">${I.copiar} Repetir</button>
      </div>
    </div>

    <div class="card">
      <h3>Passo a passo <span class="dir">${c.feitas} de ${c.total}</span></h3>
      ${c.total ? `<div class="barra" style="margin-bottom:8px"><i style="width:${(c.feitas / c.total) * 100}%"></i></div>` : ''}
      <ul class="etapas">${etapas}</ul>
      <form class="add-linha" data-form="etapa"><input class="inp" name="nome" placeholder="Nova etapa" autocomplete="off"><button class="btn peq">${I.mais}</button></form>
    </div>

    <div class="card">
      <h3>Sabores <span class="dir">${c.qtd} doces</span></h3>
      ${linhas ? `<table class="tabela"><thead><tr><th>Sabor</th><th class="d">Qtd</th><th class="d">Massa</th><th class="d">Valor</th></tr></thead>
        <tbody>${linhas}</tbody><tfoot><tr><td>Total</td><td class="d">${c.qtd}</td><td class="d">${fPeso(c.peso)}</td><td class="d">${brl(c.vendaItens)}</td></tr></tfoot></table>`
        : '<p class="suave" style="margin:0">Nenhum sabor ainda. Toque em Editar para escolher.</p>'}
    </div>

    <div class="grade-2" style="margin-top:12px">
      <div class="card">
        <h3>Valores</h3>
        <div class="contas">
          <div><span>Doces</span><span>${brl(c.vendaItens)}</span></div>
          ${extras}
          ${c.desconto ? `<div><span>Desconto</span><span>− ${brl(c.desconto)}</span></div>` : ''}
          <div class="total"><span>Valor final</span><span>${brl(c.venda)}</span></div>
          <div class="${c.temReal ? 'riscado' : ''}"><span>Custo estimado</span><span>${brl(c.custoEst)}</span></div>
          ${c.temReal ? `<div><span>Custo real</span><span>${brl(c.custoReal)}</span></div>` : ''}
          <div class="total ${c.lucro < 0 ? 'neg' : 'lucro'}"><span>Lucro <small class="suave">(${pct(c.margem)})</small></span><span>${brl(c.lucro)}</span></div>
        </div>
        ${c.semCusto ? '<p class="dica">Algum sabor está sem custo cadastrado, então o custo estimado está menor que o real. Preencha em Sabores.</p>' : ''}
        <div style="margin-top:14px">
          <div class="rot suave" style="font-size:12px;font-weight:700;margin-bottom:6px">Pagamento</div>
          <div class="segs" style="margin:0">${Object.entries(PAG).map(([k, [t]]) => `<button data-acao="pag" data-v="${k}" aria-selected="${(e.pagamento || 'pendente') === k}">${t.replace('Pagamento ', '').replace(/^p/, 'P')}</button>`).join('')}</div>
        </div>
      </div>
      <div class="card">
        <h3>Custo real <span class="dir">${brl(c.custoReal)}</span></h3>
        ${reais ? `<ul class="custos-lista">${reais}</ul>` : '<p class="suave" style="margin:0 0 4px;font-size:13px">Lance aqui o que gastou de verdade (leite condensado, granulado, forminhas, caixa…). Quando tiver algum item, o lucro passa a usar o custo real no lugar do estimado.</p>'}
        <form class="add-linha" data-form="custo">
          <input class="inp" name="desc" placeholder="Item" autocomplete="off">
          <input class="inp" name="valor" placeholder="R$" inputmode="decimal" style="max-width:90px">
          <button class="btn peq">${I.mais}</button>
        </form>
      </div>
    </div>

    <div style="margin-top:22px;text-align:center"><button class="btn perigo peq" data-acao="enc-apagar">${I.lixo} Apagar encomenda</button></div>`;
}

/* ================= Agenda ================= */
function vAgenda() {
  if (!UI.calMes) { const d = new Date(); UI.calMes = new Date(d.getFullYear(), d.getMonth(), 1); }
  const m = UI.calMes;
  const ini = new Date(m.getFullYear(), m.getMonth(), 1 - m.getDay());
  const porDia = {};
  S.encomendas.forEach((e) => { (porDia[e.dataEntrega] = porDia[e.dataEntrega] || []).push(e); });
  let cel = SEMANA.map((s) => `<div class="sem">${s.slice(0, 3)}</div>`).join('');
  for (let i = 0; i < 42; i++) {
    const d = new Date(ini.getFullYear(), ini.getMonth(), ini.getDate() + i);
    if (i >= 35 && d.getMonth() !== m.getMonth()) break;
    const k = iso(d);
    const es = porDia[k] || [];
    const cls = [d.getMonth() !== m.getMonth() ? 'fora' : '', k === hoje() ? 'hoje' : '', k === UI.calSel ? 'sel' : ''].join(' ');
    const doces = es.reduce((a, e) => a + contas(e).qtd, 0);
    cel += `<button class="${cls}" data-acao="cal-dia" data-d="${k}" aria-label="${fLonga(k)}${es.length ? `, ${es.length} encomenda(s)` : ''}">
      ${d.getDate()}<span class="pts">${es.slice(0, 4).map((e) => `<i class="${e.entregue ? 'feita' : ''}"></i>`).join('')}</span>${doces ? `<span class="qt">${doces}</span>` : ''}</button>`;
  }
  const doDia = (porDia[UI.calSel] || []).sort(porEntrega);
  const mesEs = S.encomendas.filter((e) => (e.dataEntrega || '').startsWith(iso(m).slice(0, 7)));
  return `<div class="cabeca"><div><h1>Agenda</h1><div class="sub">${mesEs.length} encomenda${mesEs.length === 1 ? '' : 's'} em ${MESES[m.getMonth()]}</div></div>
      <button class="btn peq" data-acao="cal-hoje">Hoje</button></div>
    <div class="card">
      <div class="cal-topo">
        <button class="icone-btn" data-acao="cal-mes" data-v="-1" aria-label="Mês anterior">${I.voltar}</button>
        <h2>${MESES[m.getMonth()]} ${m.getFullYear()}</h2>
        <button class="icone-btn" data-acao="cal-mes" data-v="1" aria-label="Próximo mês">${I.prox}</button>
      </div>
      <div class="cal">${cel}</div>
    </div>
    <h2 class="secao" style="text-transform:none">${fLonga(UI.calSel)}</h2>
    ${doDia.length ? `<div class="lista">${doDia.map((e) => encCard(e)).join('')}</div>` : '<p class="suave" style="margin:0 0 12px">Nada marcado para este dia.</p>'}
    <div style="margin-top:12px"><button class="btn" data-acao="nova-enc" data-dia="${UI.calSel}">${I.mais} Encomenda para este dia</button></div>`;
}

/* ================= Vendas (histórico) ================= */
function vVendas() {
  const entregues = S.encomendas.filter((e) => e.entregue);
  const anos = [...new Set([new Date().getFullYear(), ...entregues.map((e) => +String(e.dataEntrega).slice(0, 4))])].filter(Boolean).sort((a, b) => b - a);
  const doAno = entregues.filter((e) => String(e.dataEntrega).startsWith(String(UI.ano))).sort((a, b) => porEntrega(b, a));
  const cs = doAno.map((e) => [e, contas(e)]);
  const tot = cs.reduce((a, [, c]) => ({ v: a.v + c.venda, c: a.c + c.custo, l: a.l + c.lucro, q: a.q + c.qtd }), { v: 0, c: 0, l: 0, q: 0 });
  const meses = {};
  cs.forEach(([e, c]) => { const k = e.dataEntrega.slice(0, 7); (meses[k] = meses[k] || []).push([e, c]); });
  const top = {};
  doAno.forEach((e) => (e.itens || []).forEach((i) => { top[i.nome] = (top[i.nome] || 0) + num(i.qtd); }));
  const topLista = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxTop = topLista[0]?.[1] || 1;

  const blocos = Object.keys(meses).sort().reverse().map((k) => {
    const l = meses[k];
    const v = l.reduce((a, [, c]) => a + c.venda, 0), lu = l.reduce((a, [, c]) => a + c.lucro, 0);
    const mi = +k.slice(5) - 1;
    return `<div class="bloco">
      <div class="bloco-topo"><h3>${MESES[mi][0].toUpperCase() + MESES[mi].slice(1)}</h3><div class="dir"><b>${brl(v)}</b><br>lucro ${brl(lu)}</div></div>
      ${l.map(([e, c]) => `<a class="linha-item" href="#/encomenda/${encodeURIComponent(e.id)}">
        <span class="ini" style="background:var(--ouro-soft);color:var(--ouro-forte);font-size:13px">${pISO(e.dataEntrega).getDate()}</span>
        <span class="meio"><strong>${esc(titulo(e))}</strong><span>${c.qtd} doces${e.tipo ? ` · ${esc(e.tipo)}` : ''}</span></span>
        <span class="dir"><b>${brl(c.venda)}</b><span class="verde">${brl(c.lucro)}</span></span></a>`).join('')}
    </div>`;
  }).join('');

  return `<div class="cabeca"><div><h1>Vendas</h1><div class="sub">Histórico do que já foi entregue</div></div>
      <button class="btn peq prim" data-acao="nova-venda">${I.mais} Lançar venda</button></div>
    <div class="segs">${anos.map((a) => `<button data-acao="ano" data-v="${a}" aria-selected="${a === UI.ano}">${a}</button>`).join('')}</div>
    <div class="stats">
      <div class="stat"><small>Faturado</small><b>${brl(tot.v)}</b></div>
      <div class="stat"><small>Custos</small><b>${brl(tot.c)}</b></div>
      <div class="stat lucro"><small>Lucro</small><b>${brl(tot.l)}</b></div>
    </div>
    <div class="stats" style="margin-top:10px">
      <div class="stat"><small>Encomendas</small><b>${doAno.length}</b></div>
      <div class="stat"><small>Doces</small><b>${tot.q.toLocaleString('pt-BR')}</b></div>
      <div class="stat"><small>Margem</small><b>${tot.v ? pct(tot.l / tot.v) : '—'}</b></div>
    </div>
    ${topLista.length ? `<h2 class="secao">Mais vendidos</h2><div class="card">${topLista.map(([n, q]) => `
      <div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:13.5px;font-weight:600"><span>${esc(n)}</span><span class="num">${q.toLocaleString('pt-BR')}</span></div>
      <div class="barra" style="margin-top:5px"><i style="width:${(q / maxTop) * 100}%"></i></div></div>`).join('')}</div>` : ''}
    <h2 class="secao">Por mês</h2>
    ${blocos || vazio('Nenhuma venda em ' + UI.ano, 'Quando marcar uma encomenda como entregue, ela vem para cá com os valores daquele dia.')}`;
}

/* ================= Clientes ================= */
function statsCli(id) {
  const es = S.encomendas.filter((e) => e.clienteId === id);
  const ent = es.filter((e) => e.entregue);
  const gasto = ent.reduce((a, e) => a + contas(e).venda, 0);
  const ult = [...es].sort(porEntrega).pop();
  return { es, ent, gasto, ult };
}
function listaClientes() {
  const q = normal(UI.buscaCli);
  const l = [...S.clientes].filter((c) => !q || normal(`${c.nome} ${c.telefone} ${c.instagram}`).includes(q)).sort((a, b) => a.nome.localeCompare(b.nome));
  if (!S.clientes.length) return vazio('Nenhum cliente ainda', 'Cadastre antes ou na hora de criar a encomenda.', `<button class="btn prim" data-acao="novo-cli">${I.mais} Novo cliente</button>`);
  if (!l.length) return '<p class="suave">Ninguém com esse nome.</p>';
  return `<div class="bloco">${l.map((c) => {
    const s = statsCli(c.id);
    return `<a class="linha-item" href="#/cliente/${encodeURIComponent(c.id)}"><span class="ini">${esc(iniciais(c.nome))}</span>
      <span class="meio"><strong>${esc(c.nome)}</strong><span>${esc(c.telefone || (c.instagram ? '@' + c.instagram.replace(/^@/, '') : '') || 'Sem contato')}</span></span>
      <span class="dir"><b>${brl(s.gasto)}</b>${s.es.length} pedido${s.es.length === 1 ? '' : 's'}</span></a>`;
  }).join('')}</div>`;
}
function vClientes() {
  return `<div class="cabeca"><div><h1>Clientes</h1><div class="sub">${S.clientes.length} cadastrado${S.clientes.length === 1 ? '' : 's'}</div></div>
      <button class="btn peq prim" data-acao="novo-cli">${I.mais} Novo cliente</button></div>
    ${S.clientes.length ? `<input class="busca" id="busca-cli" type="search" placeholder="Buscar por nome, telefone ou @" value="${esc(UI.buscaCli)}" autocomplete="off">` : ''}
    <div id="lista-cli">${listaClientes()}</div>`;
}
function vCliente(id) {
  const c = S.cli[id];
  if (!c) return `<a class="voltar" href="#/clientes">${I.voltar} Clientes</a>${vazio('Cliente não encontrado', 'Pode ter sido apagado.')}`;
  const s = statsCli(id);
  const sab = {};
  s.es.forEach((e) => (e.itens || []).forEach((i) => { sab[i.nome] = (sab[i.nome] || 0) + num(i.qtd); }));
  const fav = Object.entries(sab).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const tel = String(c.telefone || '').replace(/\D/g, '');
  const wa = tel ? `https://wa.me/${tel.length <= 11 ? '55' + tel : tel}` : '';
  const ig = String(c.instagram || '').replace(/^@/, '').trim();
  const doces = s.ent.reduce((a, e) => a + contas(e).qtd, 0);
  return `<a class="voltar" href="#/clientes" data-acao="voltar" data-padrao="#/clientes">${I.voltar} Voltar</a>
    <div class="perfil"><span class="ini">${esc(iniciais(c.nome))}</span><div><h1>${esc(c.nome)}</h1>
      <div class="suave" style="font-size:13px">${s.ult ? `Último pedido: ${fNum(s.ult.dataEntrega)}` : 'Ainda sem pedidos'}</div></div></div>
    <div class="stats">
      <div class="stat"><small>Pedidos</small><b>${s.es.length}</b></div>
      <div class="stat"><small>Gastou</small><b>${brl(s.gasto)}</b></div>
      <div class="stat"><small>Doces</small><b>${doces.toLocaleString('pt-BR')}</b></div>
    </div>
    <div class="card" style="margin-top:12px">
      <div class="dados">
        ${c.telefone ? `<div>${I.tel}<span>${esc(c.telefone)}${wa ? ` · <a href="${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</span></div>` : ''}
        ${ig ? `<div>${I.insta}<a href="https://instagram.com/${encodeURIComponent(ig)}" target="_blank" rel="noopener">@${esc(ig)}</a></div>` : ''}
        ${c.endereco ? `<div>${I.local}<span style="white-space:pre-wrap">${esc(c.endereco)}</span></div>` : ''}
        ${c.aniversario ? `<div>${I.bolo}<span>Aniversário: ${esc(c.aniversario)}</span></div>` : ''}
        ${c.obs ? `<div>${I.nota}<span style="white-space:pre-wrap">${esc(c.obs)}</span></div>` : ''}
        ${!c.telefone && !ig && !c.endereco && !c.aniversario && !c.obs ? '<span class="suave">Sem dados de contato. Toque em Editar para completar.</span>' : ''}
      </div>
      ${fav.length ? `<div style="margin-top:14px"><div class="suave" style="font-size:12px;font-weight:700;margin-bottom:6px">Sabores que mais pede</div>
        <div class="chips">${fav.map(([n, q]) => `<span class="chip sem-cor">${esc(n)} · ${q}</span>`).join('')}</div></div>` : ''}
      <div class="linha-btns" style="margin-top:16px">
        <button class="btn peq prim" data-acao="nova-enc" data-cli="${esc(id)}">${I.mais} Nova encomenda</button>
        <button class="btn peq" data-acao="cli-editar" data-id="${esc(id)}">${I.lapis} Editar</button>
      </div>
    </div>
    <h2 class="secao">Histórico de compras <span class="cont">${s.es.length}</span></h2>
    ${s.es.length ? `<div class="lista">${[...s.es].sort((a, b) => porEntrega(b, a)).map((e) => encCard(e, e.entregue)).join('')}</div>` : '<p class="suave">Nenhuma encomenda ainda.</p>'}
    <div style="margin-top:22px;text-align:center"><button class="btn perigo peq" data-acao="cli-apagar" data-id="${esc(id)}">${I.lixo} Apagar cliente</button></div>`;
}

/* ================= Sabores e categorias ================= */
function vSabores() {
  if (!S.categorias.length && !S.sabores.length) {
    return `<div class="cabeca"><div><h1>Sabores</h1><div class="sub">Categorias dão o preço de venda; cada sabor tem o seu custo e peso</div></div></div>
      ${vazio('Nenhum sabor ainda', 'Comece pela tabela antiga do Notion (40 sabores e as categorias com os preços) ou crie do zero.',
        `<div class="linha-btns" style="justify-content:center"><button class="btn prim" data-acao="importar">${I.baixar} Usar a tabela do Notion</button><button class="btn" data-acao="nova-cat">${I.mais} Criar categoria</button></div>`)}`;
  }
  const segs = `<div class="segs"><button data-acao="aba-sab" data-v="sabores" aria-selected="${UI.abaSab === 'sabores'}">Sabores · ${S.sabores.length}</button><button data-acao="aba-sab" data-v="categorias" aria-selected="${UI.abaSab === 'categorias'}">Categorias · ${S.categorias.length}</button></div>`;
  const cabeca = `<div class="cabeca"><div><h1>Sabores</h1><div class="sub">A categoria dá o preço de venda; o custo e o peso ficam em cada sabor</div></div>
    <button class="btn peq prim" data-acao="${UI.abaSab === 'sabores' ? 'novo-sab' : 'nova-cat'}">${I.mais} ${UI.abaSab === 'sabores' ? 'Novo sabor' : 'Nova categoria'}</button></div>`;

  if (UI.abaSab === 'categorias') {
    return cabeca + segs + `<div class="bloco">${catsOrdenadas().map((c) => {
      const a = atual(c.precos);
      const n = S.sabores.filter((s) => s.categoriaId === c.id).length;
      return `<button class="linha-item" data-acao="cat-editar" data-id="${esc(c.id)}">
        <span class="meio"><strong>${esc(c.nome)}</strong><span>${n} sabor${n === 1 ? '' : 'es'}${a ? ` · desde ${fNum(a.desde)}` : ''}${(c.precos || []).length > 1 ? ` · ${(c.precos || []).length} preços no histórico` : ''}</span></span>
        <span class="dir"><b>${a ? brl(a.valor) : '<span class="falta">sem preço</span>'}</b>por unidade</span></button>`;
    }).join('')}</div>`;
  }

  const grupos = catsOrdenadas().map((c) => [c, S.sabores.filter((s) => s.categoriaId === c.id)]);
  const sem = S.sabores.filter((s) => !S.cat[s.categoriaId]);
  if (sem.length) grupos.push([{ id: '', nome: 'Sem categoria', precos: [] }, sem]);
  return cabeca + segs + grupos.filter(([, l]) => l.length).map(([c, l]) => {
    const p = vigente(c.precos, hoje());
    return `<div class="bloco"><div class="bloco-topo"><h3>${esc(c.nome)}</h3><div class="dir">venda <b>${p !== null ? brl(p) : '—'}</b></div></div>
      ${l.sort((a, b) => a.nome.localeCompare(b.nome)).map((s) => {
        const cu = custoSab(s, hoje());
        const lu = p !== null && cu !== null ? p - cu : null;
        return `<button class="linha-item" data-acao="sab-editar" data-id="${esc(s.id)}">
          <span class="meio"><strong>${esc(s.nome)}</strong><span>${num(s.pesoG) ? `${num(s.pesoG)} g` : '<span class="falta">sem peso</span>'} · ${cu !== null ? `custo ${brl(cu)}` : '<span class="falta">sem custo</span>'}</span></span>
          <span class="dir">${lu !== null ? `<b class="verde" style="color:var(--verde)">${brl(lu)}</b>lucro/un · ${pct(p ? lu / p : 0)}` : ''}</span></button>`;
      }).join('')}</div>`;
  }).join('');
}

/* ================= Formulário: encomenda ================= */
function linhaVazia() { return { saborId: '', qtd: '' }; }
function snap(item, data) {
  const s = S.sab[item.saborId];
  if (!s) return;
  const c = S.cat[s.categoriaId];
  item.nome = s.nome;
  item.categoriaId = s.categoriaId || '';
  item.categoriaNome = c?.nome || '';
  item.pesoG = num(s.pesoG);
  item.precoUnit = vigente(c?.precos, data) ?? 0;
  item.custoUnit = vigente(s.custos, data) ?? 0;
}

function fEncomenda(base = {}) {
  const editando = !!base.id;
  const F = JSON.parse(JSON.stringify({
    clienteId: '', titulo: '', tipo: 'Cento de doces', dataRecebida: hoje(), dataEntrega: '', horaEntrega: '', cores: [], itens: [], extras: [],
    desconto: '', pagamento: 'pendente', valorSinal: '', obs: '', entregue: false, ...base,
  }));
  F.itens = (F.itens || []).map((i) => ({ ...i, qtd: i.qtd === '' ? '' : String(i.qtd) }));
  if (!F.itens.length) F.itens.push(linhaVazia());
  F.extras = (F.extras || []).map((x) => ({ desc: x.desc || '', custo: dec(x.custo), cobrado: dec(x.cobrado) }));
  F.desconto = dec(F.desconto); F.valorSinal = dec(F.valorSinal);
  const novo = { nome: '', telefone: '' };
  const coresExtras = () => F.cores.filter((k) => !Object.keys(CORES).some((c) => normal(c) === normal(k)));

  const opcoesSabor = (sel) => {
    let h = '<option value="">Escolha o sabor…</option>';
    catsOrdenadas().forEach((c) => {
      const l = S.sabores.filter((s) => s.categoriaId === c.id).sort((a, b) => a.nome.localeCompare(b.nome));
      if (!l.length) return;
      const p = vigente(c.precos, F.dataRecebida);
      h += `<optgroup label="${esc(c.nome)}${p !== null ? ' · ' + brl(p) : ''}">${l.map((s) => `<option value="${esc(s.id)}" ${s.id === sel ? 'selected' : ''}>${esc(s.nome)}</option>`).join('')}</optgroup>`;
    });
    const sem = S.sabores.filter((s) => !S.cat[s.categoriaId]);
    if (sem.length) h += `<optgroup label="Sem categoria">${sem.map((s) => `<option value="${esc(s.id)}" ${s.id === sel ? 'selected' : ''}>${esc(s.nome)}</option>`).join('')}</optgroup>`;
    const i = F.itens.find((x) => x.saborId === sel);
    if (sel && !S.sab[sel] && i) h += `<option value="${esc(sel)}" selected>${esc(i.nome)} (apagado)</option>`;
    return h;
  };
  const calcItem = (i) => {
    if (!i.saborId) return '<span>Escolha o sabor e a quantidade</span>';
    const q = num(i.qtd);
    return `<span>${esc(i.categoriaNome || 'sem categoria')} · ${brl(i.precoUnit)}/un</span><span>venda <b>${brl(q * num(i.precoUnit))}</b></span><span>custo ${num(i.custoUnit) ? brl(q * num(i.custoUnit)) : '<span class="falta">sem custo</span>'}</span>${num(i.pesoG) ? `<span>massa ${fPeso(q * num(i.pesoG))}</span>` : ''}`;
  };

  const corpo = () => {
    const clis = [...S.clientes].sort((a, b) => a.nome.localeCompare(b.nome));
    return `
    <div class="grupo">
      <div class="campo"><label for="f-cli">Cliente</label>
        <select id="f-cli" data-f="clienteId">
          <option value="">Escolha o cliente…</option>
          <option value="__novo" ${F.clienteId === '__novo' ? 'selected' : ''}>+ Cadastrar cliente novo</option>
          ${clis.map((c) => `<option value="${esc(c.id)}" ${c.id === F.clienteId ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}
        </select></div>
      ${F.clienteId === '__novo' ? `<div class="lado"><div class="campo"><label for="f-nc-nome">Nome</label><input id="f-nc-nome" data-nc="nome" value="${esc(novo.nome)}" autocomplete="off"></div>
        <div class="campo"><label for="f-nc-tel">Telefone</label><input id="f-nc-tel" data-nc="telefone" inputmode="tel" value="${esc(novo.telefone)}" autocomplete="off"></div></div>` : ''}
      <div class="campo"><label for="f-tit">Nome da encomenda <span style="font-weight:500">(opcional)</span></label>
        <input id="f-tit" data-f="titulo" value="${esc(F.titulo)}" placeholder="Ex.: Casamento Thalyta. Vazio = nome do cliente" autocomplete="off"></div>
      <div class="campo"><label for="f-tipo">Tipo</label><select id="f-tipo" data-f="tipo">${TIPOS.map((t) => `<option ${t === F.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    </div>

    <div class="grupo">
      <div class="lado-3"><div class="campo"><label for="f-ent">Data de entrega</label><input id="f-ent" type="date" data-f="dataEntrega" value="${esc(F.dataEntrega)}"></div>
        <div class="campo"><label for="f-hora">Hora</label><input id="f-hora" type="time" data-f="horaEntrega" value="${esc(F.horaEntrega)}"></div></div>
      <div class="campo" style="margin-bottom:4px"><label for="f-rec">Recebida em</label><input id="f-rec" type="date" data-f="dataRecebida" value="${esc(F.dataRecebida)}">
        <span class="ajuda">Os preços de venda e custo são os que valiam nesta data.</span></div>
    </div>

    <div class="grupo">
      <div class="g-topo"><b>Cores</b></div>
      <div class="chips">${Object.keys(CORES).map((k) => `<button type="button" class="chip" data-cor="${esc(k)}" aria-pressed="${F.cores.some((c) => normal(c) === normal(k))}">${swatch(k)}${esc(k)}</button>`).join('')}
        ${coresExtras().map((k) => `<button type="button" class="chip" data-cor="${esc(k)}" aria-pressed="true">${swatch(k)}${esc(k)}</button>`).join('')}</div>
      <div class="add-linha"><input class="inp" id="f-cor-outra" placeholder="Outra cor" autocomplete="off"><button type="button" class="btn peq" data-m="cor-add">${I.mais}</button></div>
    </div>

    <div class="grupo">
      <div class="g-topo"><b>Sabores</b><span class="suave" style="font-size:12px" id="f-qtd-tot"></span></div>
      ${S.sabores.length ? '' : '<p class="dica" style="margin-top:0">Ainda não há sabores cadastrados. Cadastre na aba Sabores.</p>'}
      ${F.itens.map((i, n) => `<div class="item-linha">
        <select id="it-${n}-s" data-item="${n}" data-k="saborId" aria-label="Sabor">${opcoesSabor(i.saborId)}</select>
        <input id="it-${n}-q" data-item="${n}" data-k="qtd" type="number" inputmode="numeric" min="0" placeholder="Qtd" value="${esc(i.qtd)}" aria-label="Quantidade">
        <button type="button" class="x-btn" data-m="item-del" data-i="${n}" aria-label="Tirar sabor">${I.x}</button>
        <div class="calc" id="calc-${n}">${calcItem(i)}</div></div>`).join('')}
      <button type="button" class="btn peq" data-m="item-add" style="margin-top:10px">${I.mais} Sabor</button>
    </div>

    <div class="grupo">
      <div class="g-topo"><b>Outros gastos</b></div>
      <p class="dica" style="margin:-4px 0 10px">Caixa, forminhas, fita, frete… Em <b>custo</b> vai o que você paga; em <b>cobrado</b>, o que entra no valor da cliente (deixe 0 se não cobrar).</p>
      ${F.extras.map((x, n) => `<div class="extra-linha">
        <label>Item<input id="ex-${n}-d" data-extra="${n}" data-k="desc" value="${esc(x.desc)}" placeholder="Ex.: caixa" autocomplete="off"></label>
        <label>Custo<input id="ex-${n}-c" data-extra="${n}" data-k="custo" inputmode="decimal" value="${esc(x.custo)}" placeholder="0,00"></label>
        <label>Cobrado<input id="ex-${n}-v" data-extra="${n}" data-k="cobrado" inputmode="decimal" value="${esc(x.cobrado)}" placeholder="0,00"></label>
        <button type="button" class="x-btn" data-m="extra-del" data-i="${n}" aria-label="Tirar">${I.x}</button></div>`).join('')}
      <button type="button" class="btn peq" data-m="extra-add" style="margin-top:6px">${I.mais} Gasto</button>
    </div>

    <div class="grupo">
      <div class="lado"><div class="campo"><label for="f-desc">Desconto (R$)</label><input id="f-desc" data-f="desconto" inputmode="decimal" value="${esc(F.desconto)}" placeholder="0,00"></div>
        <div class="campo"><label for="f-pag">Pagamento</label><select id="f-pag" data-f="pagamento">${Object.entries(PAG).map(([k, [t]]) => `<option value="${k}" ${k === F.pagamento ? 'selected' : ''}>${t.replace('Pagamento p', 'P')}</option>`).join('')}</select></div></div>
      ${F.pagamento === 'sinal' ? `<div class="campo"><label for="f-sinal">Valor do sinal (R$)</label><input id="f-sinal" data-f="valorSinal" inputmode="decimal" value="${esc(F.valorSinal)}" placeholder="0,00"></div>` : ''}
      <div class="campo"><label for="f-obs">Observações</label><textarea id="f-obs" data-f="obs" placeholder="Tema da festa, embalagem, endereço de entrega…">${esc(F.obs)}</textarea></div>
      <label class="check-linha"><input type="checkbox" id="f-entregue" data-f="entregue" ${F.entregue ? 'checked' : ''}> Já foi entregue (venda pronta)</label>
    </div>`;
  };

  const m = abrirModal({
    titulo: editando ? 'Editar encomenda' : 'Nova encomenda',
    corpo: corpo(),
    pe: `<div class="resumo" id="f-resumo"></div><button class="btn prim" data-m="salvar">Salvar</button>`,
  });
  const resumo = () => {
    const c = contas({ ...F, itens: F.itens.filter((i) => i.saborId), custosReais: base.custosReais || [] });
    $('#f-resumo', m).innerHTML = `<b>${brl(c.venda)}</b>${c.qtd} doces · custo ${brl(c.custo)} · <span class="verde">lucro ${brl(c.lucro)}</span>`;
    const t = $('#f-qtd-tot', m); if (t) t.textContent = c.qtd ? `${c.qtd} doces${c.peso ? ' · ' + fPeso(c.peso) : ''}` : '';
  };
  const redesenhar = () => { const corpoEl = $('.modal-corpo', m); const y = corpoEl.scrollTop; corpoEl.innerHTML = corpo(); corpoEl.scrollTop = y; resumo(); };
  resumo();

  m.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.dataset.f && el.type !== 'checkbox' && el.tagName !== 'SELECT') { F[el.dataset.f] = el.value; }
    if (el.dataset.nc) novo[el.dataset.nc] = el.value;
    if (el.dataset.item && el.dataset.k === 'qtd') { const i = F.itens[+el.dataset.item]; i.qtd = el.value; $(`#calc-${el.dataset.item}`, m).innerHTML = calcItem(i); }
    if (el.dataset.extra) F.extras[+el.dataset.extra][el.dataset.k] = el.value;
    resumo();
  });
  m.addEventListener('change', (ev) => {
    const el = ev.target;
    if (el.dataset.f === 'entregue') { F.entregue = el.checked; return; }
    if (el.dataset.f && el.tagName === 'SELECT') { F[el.dataset.f] = el.value; redesenhar(); return; }
    if (el.dataset.f === 'dataRecebida') { F.dataRecebida = el.value || hoje(); F.itens.forEach((i) => snap(i, F.dataRecebida)); redesenhar(); return; }
    if (el.dataset.item && el.dataset.k === 'saborId') {
      const i = F.itens[+el.dataset.item]; i.saborId = el.value; snap(i, F.dataRecebida);
      if (el.value && +el.dataset.item === F.itens.length - 1) F.itens.push(linhaVazia());
      redesenhar();
      const q = $(`#it-${el.dataset.item}-q`, m); if (q && !q.value) q.focus();
    }
  });
  m.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-m],[data-cor]');
    if (!b) return;
    if (b.dataset.cor) {
      const k = b.dataset.cor; const j = F.cores.findIndex((c) => normal(c) === normal(k));
      if (j >= 0) F.cores.splice(j, 1); else F.cores.push(k);
      b.setAttribute('aria-pressed', j < 0);
      return;
    }
    const a = b.dataset.m;
    if (a === 'cor-add') { const inp = $('#f-cor-outra', m); const v = inp.value.trim(); if (v && !F.cores.some((c) => normal(c) === normal(v))) F.cores.push(v); redesenhar(); return; }
    if (a === 'item-add') { F.itens.push(linhaVazia()); redesenhar(); $(`#it-${F.itens.length - 1}-s`, m)?.focus(); return; }
    if (a === 'item-del') { F.itens.splice(+b.dataset.i, 1); if (!F.itens.length) F.itens.push(linhaVazia()); redesenhar(); return; }
    if (a === 'extra-add') { F.extras.push({ desc: '', custo: '', cobrado: '' }); redesenhar(); $(`#ex-${F.extras.length - 1}-d`, m)?.focus(); return; }
    if (a === 'extra-del') { F.extras.splice(+b.dataset.i, 1); redesenhar(); return; }
    if (a === 'salvar') {
      if (!F.dataEntrega) { aviso('Falta a data de entrega'); $('#f-ent', m).focus(); return; }
      if (F.clienteId === '__novo' && !novo.nome.trim()) { aviso('Falta o nome do cliente novo'); $('#f-nc-nome', m)?.focus(); return; }
      if (!F.clienteId && !F.titulo.trim()) { aviso('Escolha o cliente ou dê um nome à encomenda'); $('#f-cli', m).focus(); return; }
      b.disabled = true;
      try {
        let clienteId = F.clienteId, clienteNome = S.cli[F.clienteId]?.nome || '';
        if (clienteId === '__novo') {
          clienteNome = novo.nome.trim();
          clienteId = await store.criar('clientes', { nome: clienteNome, telefone: novo.telefone.trim(), instagram: '', endereco: '', aniversario: '', obs: '' });
        }
        const doc = {
          clienteId, clienteNome, titulo: F.titulo.trim(), tipo: F.tipo, dataRecebida: F.dataRecebida, dataEntrega: F.dataEntrega, horaEntrega: F.horaEntrega,
          cores: F.cores,
          itens: F.itens.filter((i) => i.saborId && num(i.qtd) > 0).map((i) => ({ saborId: i.saborId, nome: i.nome, categoriaId: i.categoriaId || '', categoriaNome: i.categoriaNome || '', qtd: num(i.qtd), precoUnit: num(i.precoUnit), custoUnit: num(i.custoUnit), pesoG: num(i.pesoG) })),
          extras: F.extras.filter((x) => x.desc.trim() || num(x.custo) || num(x.cobrado)).map((x) => ({ desc: x.desc.trim(), custo: num(x.custo), cobrado: num(x.cobrado) })),
          desconto: num(F.desconto), pagamento: F.pagamento, valorSinal: F.pagamento === 'sinal' ? num(F.valorSinal) : 0, obs: F.obs.trim(),
          entregue: !!F.entregue, entregueEm: F.entregue ? (base.entregueEm || F.dataEntrega || hoje()) : '',
        };
        let id = base.id;
        if (editando) {
          if (doc.entregue && !base.entregue) doc.etapas = (base.etapas || []).map((x) => ({ ...x, feito: true, em: x.em || hoje() }));
          await store.atualizar('encomendas', id, doc);
        } else {
          doc.etapas = ETAPAS_PADRAO.map((n) => ({ nome: n, feito: doc.entregue, em: doc.entregue ? hoje() : '' }));
          doc.custosReais = [];
          id = await store.criar('encomendas', doc);
        }
        m.fechar();
        aviso(editando ? 'Encomenda atualizada' : 'Encomenda criada');
        if (!editando) location.hash = `#/encomenda/${encodeURIComponent(id)}`;
      } catch (e) { b.disabled = false; falha(e); }
    }
  });
  setTimeout(() => { if (!editando && !F.clienteId) $('#f-cli', m)?.focus(); }, 60);
}

/* ================= Formulário: cliente ================= */
function fCliente(c = {}) {
  const ed = !!c.id;
  const m = abrirModal({
    titulo: ed ? 'Editar cliente' : 'Novo cliente', peq: true,
    corpo: `<form id="f-cliente">
      <div class="campo"><label for="c-nome">Nome</label><input id="c-nome" name="nome" value="${esc(c.nome)}" required autocomplete="off"></div>
      <div class="lado"><div class="campo"><label for="c-tel">Telefone / WhatsApp</label><input id="c-tel" name="telefone" inputmode="tel" value="${esc(c.telefone)}" autocomplete="off"></div>
        <div class="campo"><label for="c-ig">Instagram</label><input id="c-ig" name="instagram" value="${esc(c.instagram)}" placeholder="@" autocomplete="off"></div></div>
      <div class="campo"><label for="c-end">Endereço</label><textarea id="c-end" name="endereco" style="min-height:58px">${esc(c.endereco)}</textarea></div>
      <div class="campo"><label for="c-niver">Aniversário</label><input id="c-niver" name="aniversario" value="${esc(c.aniversario)}" placeholder="dd/mm" autocomplete="off"></div>
      <div class="campo"><label for="c-obs">Observações</label><textarea id="c-obs" name="obs" placeholder="Preferências, alergias, como conheceu…">${esc(c.obs)}</textarea></div>
    </form>`,
    pe: `<span class="resumo"></span><button class="btn prim" data-m="salvar">Salvar</button>`,
  });
  const salvar = async () => {
    const fd = Object.fromEntries(new FormData($('#f-cliente', m)));
    Object.keys(fd).forEach((k) => { fd[k] = String(fd[k]).trim(); });
    if (!fd.nome) { aviso('Falta o nome'); $('#c-nome', m).focus(); return; }
    try {
      if (ed) { await store.atualizar('clientes', c.id, fd); aviso('Cliente atualizado'); m.fechar(); }
      else { const id = await store.criar('clientes', fd); aviso('Cliente cadastrado'); m.fechar(); location.hash = `#/cliente/${encodeURIComponent(id)}`; }
    } catch (e) { falha(e); }
  };
  m.addEventListener('click', (ev) => { if (ev.target.closest('[data-m="salvar"]')) salvar(); });
  m.addEventListener('submit', (ev) => { ev.preventDefault(); salvar(); });
  setTimeout(() => $('#c-nome', m).focus(), 60);
}

/* ================= Formulário: histórico de valores (custo / preço) ================= */
function blocoHistorico(hist, rotulo) {
  if (!hist?.length) return '';
  const a = atual(hist);
  return `<div class="campo"><span class="rot">${rotulo}</span><ul class="historico">${[...hist].sort((x, y) => y.desde.localeCompare(x.desde)).map((h) =>
    `<li class="${h === a ? 'atual' : ''}"><span>desde ${fNum(h.desde)}${h === a ? ' · valendo agora' : h.desde > hoje() ? ' · futuro' : ''}</span>
      <span style="display:flex;align-items:center;gap:6px"><b>${brl(h.valor)}</b><button type="button" class="x-btn" data-m="hist-del" data-desde="${h.desde}" aria-label="Apagar este valor">${I.x}</button></span></li>`).join('')}</ul></div>`;
}
function aplicarValor(hist, valorTxt, desde) {
  const lista = [...(hist || [])];
  if (String(valorTxt).trim() === '') return lista;
  const v = r2(num(valorTxt));
  const cur = vigente(lista, desde);
  if (cur !== null && r2(cur) === v && lista.some((h) => h.desde <= desde)) return lista;
  const j = lista.findIndex((h) => h.desde === desde);
  if (j >= 0) lista[j] = { valor: v, desde }; else lista.push({ valor: v, desde });
  return lista.sort((a, b) => a.desde.localeCompare(b.desde));
}

/* ================= Formulário: sabor ================= */
function fSabor(s = {}) {
  const ed = !!s.id;
  let custos = [...(s.custos || [])];
  const cu = atual(custos);
  const corpo = () => {
    const cat = S.cat[$('#s-cat', m)?.value ?? s.categoriaId];
    const p = cat ? vigente(cat.precos, hoje()) : null;
    return `<form id="f-sabor">
      <div class="campo"><label for="s-nome">Nome do sabor</label><input id="s-nome" name="nome" value="${esc(s.nome)}" required autocomplete="off"></div>
      <div class="campo"><label for="s-cat">Categoria</label><select id="s-cat" name="categoriaId">
        <option value="">Sem categoria</option>${catsOrdenadas().map((c) => `<option value="${esc(c.id)}" ${c.id === (cat?.id ?? s.categoriaId) ? 'selected' : ''}>${esc(c.nome)}${vigente(c.precos, hoje()) !== null ? ' · ' + brl(vigente(c.precos, hoje())) : ''}</option>`).join('')}</select>
        <span class="ajuda">${p !== null ? `Vende a ${brl(p)} a unidade. O preço muda na categoria.` : 'O preço de venda vem da categoria.'}</span></div>
      <div class="campo"><label for="s-peso">Peso de cada um (g)</label><input id="s-peso" name="pesoG" type="number" inputmode="decimal" step="0.1" min="0" value="${esc(s.pesoG ?? '')}" placeholder="Ex.: 15"></div>
      <div class="grupo" style="box-shadow:none;border:1px solid var(--line)">
        <div class="lado"><div class="campo"><label for="s-custo">Custo por unidade (R$)</label><input id="s-custo" name="custo" inputmode="decimal" value="${cu ? dec(cu.valor) : ''}" placeholder="0,00"></div>
          <div class="campo"><label for="s-desde">Vale a partir de</label><input id="s-desde" name="desde" type="date" value="${hoje()}"></div></div>
        <details><summary class="link" style="cursor:pointer">Calcular pelo custo da receita</summary>
          <div class="lado" style="margin-top:10px"><div class="campo"><label for="s-rec">Custo da receita (R$)</label><input id="s-rec" inputmode="decimal" placeholder="0,00"></div>
            <div class="campo"><label for="s-rende">Rende (unidades)</label><input id="s-rende" type="number" inputmode="numeric" min="1" placeholder="Ex.: 40"></div></div>
          <button type="button" class="btn peq" data-m="calc">Usar como custo por unidade</button></details>
        <p class="dica">Mudar o custo não mexe nas encomendas antigas: elas guardam o valor do dia em que foram feitas.</p>
        ${blocoHistorico(custos, 'Histórico do custo')}
      </div>
      <div class="campo"><label for="s-obs">Observações</label><textarea id="s-obs" name="obs" placeholder="Receita, ingredientes, cobertura…">${esc(s.obs)}</textarea></div>
    </form>`;
  };
  const m = abrirModal({
    titulo: ed ? 'Editar sabor' : 'Novo sabor', peq: true, corpo: '',
    pe: `${ed ? `<button class="btn perigo peq" data-m="apagar">${I.lixo}</button>` : ''}<span class="resumo"></span><button class="btn prim" data-m="salvar">Salvar</button>`,
  });
  $('.modal-corpo', m).innerHTML = corpo();
  const salvar = async () => {
    const fd = Object.fromEntries(new FormData($('#f-sabor', m)));
    if (!fd.nome.trim()) { aviso('Falta o nome'); $('#s-nome', m).focus(); return; }
    const doc = { nome: fd.nome.trim(), categoriaId: fd.categoriaId, pesoG: fd.pesoG === '' ? null : num(fd.pesoG), custos: aplicarValor(custos, fd.custo, fd.desde || hoje()), obs: fd.obs.trim() };
    try {
      if (ed) await store.atualizar('sabores', s.id, doc); else await store.criar('sabores', doc);
      m.fechar(); aviso('Sabor salvo');
    } catch (e) { falha(e); }
  };
  m.addEventListener('change', (ev) => { if (ev.target.id === 's-cat') { const ajuda = ev.target.parentElement.querySelector('.ajuda'); const c = S.cat[ev.target.value]; const p = c ? vigente(c.precos, hoje()) : null; ajuda.textContent = p !== null ? `Vende a ${brl(p)} a unidade. O preço muda na categoria.` : 'O preço de venda vem da categoria.'; } });
  m.addEventListener('submit', (ev) => { ev.preventDefault(); salvar(); });
  m.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return;
    if (b.dataset.m === 'salvar') salvar();
    if (b.dataset.m === 'calc') {
      const rec = num($('#s-rec', m).value), rende = num($('#s-rende', m).value);
      if (!rec || !rende) { aviso('Preencha o custo da receita e quantas unidades rende'); return; }
      $('#s-custo', m).value = dec(rec / rende); aviso(`Custo por unidade: ${brl(rec / rende)}`);
    }
    if (b.dataset.m === 'hist-del') { custos = custos.filter((h) => h.desde !== b.dataset.desde); b.closest('li').remove(); }
    if (b.dataset.m === 'apagar') {
      if (await confirmar(`Apagar o sabor <b>${esc(s.nome)}</b>? As encomendas que já usaram ele continuam com o nome e os valores guardados.`, 'Apagar')) {
        try { await store.apagar('sabores', s.id); m.fechar(); aviso('Sabor apagado'); } catch (e) { falha(e); }
      }
    }
  });
  setTimeout(() => { if (!ed) $('#s-nome', m).focus(); }, 60);
}

/* ================= Formulário: categoria ================= */
function fCategoria(c = {}) {
  const ed = !!c.id;
  let precos = [...(c.precos || [])];
  const a = atual(precos);
  const m = abrirModal({
    titulo: ed ? 'Editar categoria' : 'Nova categoria', peq: true,
    corpo: `<form id="f-cat">
      <div class="campo"><label for="k-nome">Nome da categoria</label><input id="k-nome" name="nome" value="${esc(c.nome)}" placeholder="Ex.: Premium" required autocomplete="off"></div>
      <div class="lado"><div class="campo"><label for="k-preco">Preço de venda por unidade (R$)</label><input id="k-preco" name="preco" inputmode="decimal" value="${a ? dec(a.valor) : ''}" placeholder="0,00"></div>
        <div class="campo"><label for="k-desde">Vale a partir de</label><input id="k-desde" name="desde" type="date" value="${hoje()}"></div></div>
      <p class="dica" style="margin-top:-4px">Quando mudar o preço, as encomendas recebidas antes da data continuam com o valor antigo.</p>
      ${blocoHistorico(precos, 'Histórico do preço')}
    </form>`,
    pe: `${ed ? `<button class="btn perigo peq" data-m="apagar">${I.lixo}</button>` : ''}<span class="resumo"></span><button class="btn prim" data-m="salvar">Salvar</button>`,
  });
  const salvar = async () => {
    const fd = Object.fromEntries(new FormData($('#f-cat', m)));
    if (!fd.nome.trim()) { aviso('Falta o nome'); $('#k-nome', m).focus(); return; }
    const doc = { nome: fd.nome.trim(), precos: aplicarValor(precos, fd.preco, fd.desde || hoje()) };
    try {
      if (ed) await store.atualizar('categorias', c.id, doc);
      else await store.criar('categorias', { ...doc, ordem: Math.max(0, ...S.categorias.map((x) => x.ordem ?? 0)) + 1 });
      m.fechar(); aviso('Categoria salva');
    } catch (e) { falha(e); }
  };
  m.addEventListener('submit', (ev) => { ev.preventDefault(); salvar(); });
  m.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return;
    if (b.dataset.m === 'salvar') salvar();
    if (b.dataset.m === 'hist-del') { precos = precos.filter((h) => h.desde !== b.dataset.desde); b.closest('li').remove(); }
    if (b.dataset.m === 'apagar') {
      const n = S.sabores.filter((s) => s.categoriaId === c.id).length;
      if (n) { aviso(`Mude os ${n} sabores desta categoria antes de apagar`); return; }
      if (await confirmar(`Apagar a categoria <b>${esc(c.nome)}</b>?`, 'Apagar')) {
        try { await store.apagar('categorias', c.id); m.fechar(); aviso('Categoria apagada'); } catch (e) { falha(e); }
      }
    }
  });
  setTimeout(() => { if (!ed) $('#k-nome', m).focus(); }, 60);
}

/* ================= Ações da tela ================= */
const encAtual = () => S.encomendas.find((e) => e.id === rota().id);

document.addEventListener('click', async (ev) => {
  const b = ev.target.closest('[data-acao]');
  if (!b || b.closest('.fundo-modal')) return;
  const a = b.dataset.acao;
  const e = encAtual();
  try {
    switch (a) {
      case 'entrar': await store.entrar(); break;
      case 'sair': await store.sair(); location.hash = ''; break;
      case 'tema': aplicarTema(temaAtual() === 'escuro' ? 'claro' : 'escuro'); break;
      case 'menu-eu': {
        const ja = $('.menu-eu'); if (ja) { ja.remove(); break; }
        const d = document.createElement('div'); d.className = 'menu-eu';
        d.innerHTML = `<div class="email">${esc(S.user?.email)}</div><button class="btn peq" data-acao="sair">${I.sair} Sair</button>`;
        $('.topo').appendChild(d); break;
      }
      case 'voltar': ev.preventDefault(); voltar(b.dataset.padrao || '#/'); break;
      case 'nova-enc': {
        const base = {};
        if (b.dataset.dia) base.dataEntrega = b.dataset.dia;
        if (b.dataset.cli) base.clienteId = b.dataset.cli;
        fEncomenda(base); break;
      }
      case 'nova-venda': fEncomenda({ entregue: true, dataEntrega: hoje(), tipo: 'Caixinhas' }); break;
      case 'novo-cli': fCliente(); break;
      case 'cli-editar': fCliente(S.cli[b.dataset.id]); break;
      case 'cli-apagar': {
        const c = S.cli[b.dataset.id]; const n = S.encomendas.filter((x) => x.clienteId === c.id).length;
        if (await confirmar(`Apagar <b>${esc(c.nome)}</b>?${n ? ` As ${n} encomendas dela continuam no histórico, só sem o cadastro.` : ''}`, 'Apagar')) {
          await store.apagar('clientes', c.id); aviso('Cliente apagado'); location.hash = '#/clientes';
        }
        break;
      }
      case 'novo-sab': fSabor(); break;
      case 'sab-editar': fSabor(S.sab[b.dataset.id]); break;
      case 'nova-cat': fCategoria(); break;
      case 'cat-editar': fCategoria(S.cat[b.dataset.id]); break;
      case 'aba-sab': UI.abaSab = b.dataset.v; render(); break;
      case 'importar': {
        b.disabled = true;
        await store.criarVarios(montarSeed(store.novoId));
        aviso('Tabela do Notion importada'); break;
      }
      case 'ano': UI.ano = +b.dataset.v; render(); break;
      case 'cal-mes': UI.calMes = new Date(UI.calMes.getFullYear(), UI.calMes.getMonth() + +b.dataset.v, 1); render(); break;
      case 'cal-hoje': { const d = new Date(); UI.calMes = new Date(d.getFullYear(), d.getMonth(), 1); UI.calSel = hoje(); render(); break; }
      case 'cal-dia': {
        UI.calSel = b.dataset.d; const d = pISO(b.dataset.d);
        if (d.getMonth() !== UI.calMes.getMonth()) UI.calMes = new Date(d.getFullYear(), d.getMonth(), 1);
        render(); break;
      }
      // Encomenda aberta
      case 'enc-editar': fEncomenda(e); break;
      case 'enc-repetir': {
        const { id, dataEntrega, horaEntrega, entregue, entregueEm, etapas, custosReais, criadoEm, editadoEm, pagamento, valorSinal, ...resto } = e;
        const base = { ...resto, dataRecebida: hoje() };
        base.itens = (resto.itens || []).map((i) => { const n = { ...i }; if (S.sab[i.saborId]) snap(n, hoje()); return n; });
        fEncomenda(base); break;
      }
      case 'enc-entregar':
        await store.atualizar('encomendas', e.id, { entregue: true, entregueEm: hoje(), etapas: (e.etapas || []).map((x) => ({ ...x, feito: true, em: x.em || hoje() })) });
        aviso('Encomenda entregue! Foi para Vendas'); break;
      case 'enc-desfazer': await store.atualizar('encomendas', e.id, { entregue: false, entregueEm: '' }); aviso('Voltou para a lista a entregar'); break;
      case 'enc-apagar':
        if (await confirmar(`Apagar a encomenda <b>${esc(titulo(e))}</b>? Não tem como desfazer.`, 'Apagar')) {
          await store.apagar('encomendas', e.id); aviso('Encomenda apagada'); location.hash = '#/';
        }
        break;
      case 'etapa': {
        const et = (e.etapas || []).map((x, i) => i === +b.dataset.i ? { ...x, feito: !x.feito, em: !x.feito ? hoje() : '' } : x);
        await store.atualizar('encomendas', e.id, { etapas: et }); break;
      }
      case 'etapa-del': await store.atualizar('encomendas', e.id, { etapas: (e.etapas || []).filter((_, i) => i !== +b.dataset.i) }); break;
      case 'custo-del': await store.atualizar('encomendas', e.id, { custosReais: (e.custosReais || []).filter((_, i) => i !== +b.dataset.i) }); break;
      case 'pag': await store.atualizar('encomendas', e.id, { pagamento: b.dataset.v }); break;
    }
  } catch (err) { falha(err); }
});

document.addEventListener('submit', async (ev) => {
  const f = ev.target.closest('[data-form]');
  if (!f || f.closest('.fundo-modal')) return;
  ev.preventDefault();
  const e = encAtual(); if (!e) return;
  const fd = Object.fromEntries(new FormData(f));
  try {
    if (f.dataset.form === 'etapa') {
      const nome = String(fd.nome || '').trim(); if (!nome) return;
      await store.atualizar('encomendas', e.id, { etapas: [...(e.etapas || []), { nome, feito: false, em: '' }] });
    }
    if (f.dataset.form === 'custo') {
      const valor = num(fd.valor); const desc = String(fd.desc || '').trim();
      if (!valor) { aviso('Coloque o valor do item'); f.valor.focus(); return; }
      await store.atualizar('encomendas', e.id, { custosReais: [...(e.custosReais || []), { desc: desc || 'Custo', valor: r2(valor), data: hoje() }] });
      aviso('Custo lançado');
    }
  } catch (err) { falha(err); }
});

document.addEventListener('input', (ev) => {
  if (ev.target.id === 'busca-cli') { UI.buscaCli = ev.target.value; $('#lista-cli').innerHTML = listaClientes(); }
});
document.addEventListener('click', (ev) => { const mm = $('.menu-eu'); if (mm && !ev.target.closest('.menu-eu,[data-acao="menu-eu"]')) mm.remove(); });

/* ================= Início do app ================= */
let ouvindo = false;
function iniciar() {
  montarCasca();
  render();
  if (ouvindo) return;
  ouvindo = true;
  ['clientes', 'categorias', 'sabores', 'encomendas'].forEach((c) => {
    store.ouvir(c, (lista) => {
      S[c] = lista; indexar(); S.prontos.add(c);
      if ($('#conteudo')) render();
    }, (err) => { console.error(err); aviso('Sem permissão para ler os dados'); });
  });
}

(async () => {
  try {
    store = await abrirStore();
  } catch (e) {
    console.error(e);
    $('#app').innerHTML = '<div class="entrar"><div class="entrar-card"><p>Não foi possível carregar. Confira a internet e abra de novo.</p></div></div>';
    return;
  }
  store.aoMudarUsuario((u) => {
    if (!u) { S.user = null; telaEntrar(); return; }
    if (u.negado) { store.sair(); telaEntrar(`O e-mail ${u.email} não tem acesso a este app.`); return; }
    S.user = u; iniciar();
  });
})();

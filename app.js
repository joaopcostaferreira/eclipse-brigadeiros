// Eclipse Brigadeiros: casca do app, menu, rotas, início e agenda.
import * as C from './calc.js';
import { abrirStore, MODO_NUVEM, COLECOES } from './store.js';
import { montarMigracao, montarV3, VERSAO } from './migrar.js';
import { prodSvg } from './arte.js';
import { $, $$, esc, brl, hoje, iso, pISO, fLonga, fCurta, relativo, diasAte, iniciais, plural, maius, MESES, SEMANA, I, GOOGLE, S, UI, amb, indexar, contas, titulo, encsAbertas, gravar, falha, aviso, abrirModal, confirmar, vazio, bandeja, encCard, temaAtual, aplicarTema, fQtd } from './base.js';
import * as enc from './encomenda.js';
import * as merc from './mercado.js';
import * as fin from './financas.js';
import * as cad from './cadastro.js';

/* ================= Início ================= */
function vInicio() {
  const h = new Date().getHours(), saud = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite', nome = String(S.user?.displayName || '').split(' ')[0];
  const pend = encsAbertas(), prox = pend[0], resto = pend.slice(1);
  let heroi;
  if (prox) {
    const c = contas(prox), et = (prox.etapas || []).find((x) => !x.feito);
    heroi = `<a class="heroi" href="#/encomenda/${esc(prox.id)}">${bandeja(prox, 9, 2)}<div class="h-txt"><small>${diasAte(prox.dataEntrega) < 0 ? 'Atrasada' : 'Próxima entrega'}</small><h2>${esc(titulo(prox))}</h2><p><b>${relativo(prox.dataEntrega)}</b> · ${fLonga(prox.dataEntrega)}${prox.horaEntrega ? ` às ${esc(prox.horaEntrega)}` : ''}</p>
      <div class="h-pe"><span>${plural(c.qtd, 'doce', 'doces')}</span><span>${brl(c.venda)}</span></div><div class="barra"><i style="width:${c.total ? (c.feitas / c.total) * 100 : 0}%"></i></div><p class="agora">${et ? `Agora: <b>${esc(et.nome)}</b>` : 'Tudo pronto'}</p></div></a>`;
  } else heroi = vazio('Nenhuma encomenda para entregar', 'Chegou pedido? Comece por aqui.', `<button class="btn prim" data-acao="nova-enc">${I.mais} Nova encomenda</button>`);
  const falta = C.listaCompras('tudo', S.ctx).itens, vdo = merc.vencidos(), vndo = merc.vencendo();
  const urg = pend.filter((e) => diasAte(e.dataEntrega) <= 3 && contas(e).faltaItens);
  const al = [
    ...urg.map((e) => `<button class="alerta-linha" data-acao="comprar" data-escopo="${esc(e.id)}">${I.mercado}<span>Falta comprar para <b>${esc(titulo(e))}</b></span><em>${plural(contas(e).faltaItens, 'item', 'itens')}</em></button>`),
    ...vdo.slice(0, 3).map((l) => `<button class="alerta-linha ruim" data-acao="est-vencido" data-id="${esc(l.id)}">${prodSvg(S.prod[l.produtoId].icone)}<span><b>${esc(S.prod[l.produtoId].nome)}</b> venceu</span><em>${fQtd(l.resta, S.prod[l.produtoId].un)}</em></button>`),
    ...vndo.slice(0, 3).map((l) => `<button class="alerta-linha" data-acao="est-ver" data-id="${esc(l.produtoId)}">${prodSvg(S.prod[l.produtoId].icone)}<span><b>${esc(S.prod[l.produtoId].nome)}</b> vence ${fCurta(l.validade)}</span><em>${fQtd(l.resta, S.prod[l.produtoId].un)}</em></button>`),
  ];
  const mes = hoje().slice(0, 7), b = C.balanco(S.movimentos.filter((m) => String(m.data).startsWith(mes)));
  const atalho = (ac, ic, t, n = '', ex = '') => `<button class="atalho" data-acao="${ac}" ${ex}><span>${ic}${n ? `<i>${n}</i>` : ''}</span>${t}</button>`;
  return `<div class="cabeca"><div><h1>${saud}${nome ? `, ${esc(nome)}` : ''}</h1><div class="sub">${maius(fLonga(hoje()))}</div></div></div>${heroi}
    <div class="atalhos">${atalho('nova-enc', I.mais, 'Encomenda')}${atalho('ir', I.mercado, 'Compras', falta.length || '', 'data-v="#/mercado"')}${atalho('gasto-avulso', I.saiu, 'Gasto')}${atalho('ir', I.estoque, 'Estoque', '', 'data-v="#/estoque"')}</div>
    ${al.length ? `<div class="alertas">${al.join('')}</div>` : ''}
    ${resto.length ? `<h2 class="secao">Depois <span class="cont">${resto.length}</span></h2><div class="lista">${resto.map((e) => encCard(e)).join('')}</div>` : ''}
    <h2 class="secao">${maius(MESES[new Date().getMonth()])}</h2><a class="mes-card" href="#/financeiro"><span><small>Entrou</small><b>${brl(b.entrou)}</b></span><span><small>Saiu</small><b>${brl(b.saiu)}</b></span><span class="${b.saldo < 0 ? 'neg' : 'pos'}"><small>Sobrou</small><b>${brl(b.saldo)}</b></span></a>`;
}

/* ================= Agenda ================= */
function vAgenda() {
  if (!UI.calMes) { const d = new Date(); UI.calMes = new Date(d.getFullYear(), d.getMonth(), 1); }
  const m = UI.calMes, ini = new Date(m.getFullYear(), m.getMonth(), 1 - m.getDay()), dia = {};
  S.encomendas.forEach((e) => (dia[e.dataEntrega] = dia[e.dataEntrega] || []).push(e));
  let cel = SEMANA.map((s) => `<div class="sem">${s.slice(0, 3)}</div>`).join('');
  for (let i = 0; i < 42; i++) {
    const d = new Date(ini.getFullYear(), ini.getMonth(), ini.getDate() + i); if (i >= 35 && d.getMonth() !== m.getMonth()) break;
    const k = iso(d), es = dia[k] || [], doces = es.reduce((a, e) => a + contas(e).qtd, 0);
    cel += `<button class="${d.getMonth() !== m.getMonth() ? 'fora' : ''} ${k === hoje() ? 'hoje' : ''} ${k === UI.calSel ? 'sel' : ''}" data-acao="cal-dia" data-d="${k}" aria-label="${fLonga(k)}${es.length ? `, ${plural(es.length, 'encomenda', 'encomendas')}` : ''}">${d.getDate()}<span class="pts">${es.slice(0, 4).map((e) => `<i class="${e.entregue ? 'feita' : ''}"></i>`).join('')}</span>${doces ? `<span class="qt">${doces}</span>` : ''}</button>`;
  }
  const l = (dia[UI.calSel] || []).sort(C.porEntrega);
  return `<div class="cabeca"><div><h1>Agenda</h1></div><button class="btn peq" data-acao="cal-hoje">Hoje</button></div>
    <div class="card"><div class="mes-nav"><button class="icone-btn" data-acao="cal-mes" data-v="-1" aria-label="Mês anterior">${I.voltar}</button><h2>${maius(MESES[m.getMonth()])} <small>${m.getFullYear()}</small></h2><button class="icone-btn" data-acao="cal-mes" data-v="1" aria-label="Próximo mês">${I.prox}</button></div><div class="cal">${cel}</div></div>
    <h2 class="secao">${maius(fLonga(UI.calSel))}</h2>${l.length ? `<div class="lista">${l.map((e) => encCard(e)).join('')}</div>` : '<p class="suave">Nada marcado para este dia.</p>'}
    <button class="btn topo-m" data-acao="nova-enc" data-dia="${UI.calSel}">${I.mais} Encomenda para este dia</button>`;
}

/* ================= Casca e rotas ================= */
const VISTAS = { inicio: vInicio, agenda: vAgenda, mercado: merc.vMercado, estoque: merc.vEstoque, financeiro: fin.vFinanceiro, clientes: cad.vClientes, cliente: cad.vCliente, sabores: cad.vSabores, config: cad.vConfig, encomenda: enc.vEncomenda };
const PAI = { encomenda: 'inicio', cliente: 'clientes', vendas: 'financeiro' };
const href = (k) => `#/${k === 'inicio' ? '' : k}`;
const logo = () => `<img class="logo" data-logo src="img/${temaAtual() === 'escuro' ? 'logo-escuro' : 'logo'}.png" alt="Eclipse Brigadeiros">`;
let navFeita = '';
function montarCasca() {
  const u = S.user || {}, foto = /^https:\/\/lh\d\.googleusercontent\.com\//.test(u.photoURL || '');
  $('#app').innerHTML = `<div class="casca"><nav class="lateral" aria-label="Menu">${logo()}<div id="nav-lat"></div></nav>
    <div class="principal"><header class="topo"><a class="marca" href="#/"><img src="img/lua.png" alt=""><span><b>ECLIPSE</b><small>BRIGADEIROS</small></span></a><div class="acoes">${MODO_NUVEM ? '' : '<span class="selo-teste">Modo teste</span>'}<button class="icone-btn" data-acao="tema"></button><a class="avatar" href="#/config" aria-label="Configurações e conta">${foto ? `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : esc(iniciais(u.displayName || u.email))}</a></div></header>
    <main class="conteudo" id="conteudo"></main></div><nav class="abas-baixo" id="nav-baixo" aria-label="Abas"></nav><button class="fab" data-acao="nova-enc">${I.mais} Encomenda</button></div>`;
  navFeita = ''; montarNav(); aplicarTema(temaAtual());
}
function montarNav() {
  const o = cad.ordemNav(), k = o.join(); if (k === navFeita || !$('#nav-lat')) return; navFeita = k;
  $('#nav-lat').innerHTML = `${o.map((x) => `<a href="${href(x)}" data-nav="${x}">${I[x]}${x === 'mercado' ? 'Supermercado' : cad.NAV_INFO[x]}</a>`).join('')}<button class="btn prim" data-acao="nova-enc">${I.mais} Nova encomenda</button><div class="rodape"><a href="#/config" data-nav="config">${I.config}Configurações</a>${MODO_NUVEM ? `<button data-acao="sair">${I.sair}Sair</button>` : ''}</div>`;
  $('#nav-baixo').innerHTML = `${o.slice(0, 4).map((x) => `<a href="${href(x)}" data-nav="${x}">${I[x]}<span>${cad.NAV_INFO[x]}</span></a>`).join('')}<button data-acao="menu-mais" data-nav="mais">${I.menu}<span>Mais</span></button>`;
}
function menuMais() {
  const m = abrirModal({ titulo: 'Mais', peq: true, corpo: `<div class="mais-grade">${[...cad.ordemNav().slice(4), 'config'].map((x) => `<a href="${href(x)}" data-m="fechar"><span>${I[x]}</span>${x === 'mercado' ? 'Supermercado' : cad.NAV_INFO[x] || 'Configurações'}</a>`).join('')}${MODO_NUVEM ? `<button type="button" data-m="sair"><span>${I.sair}</span>Sair</button>` : ''}</div>` });
  m.addEventListener('click', (ev) => { if (ev.target.closest('[data-m="sair"]')) { m.fechar(); sair(); } });
}
const rota = () => { const [p, id] = location.hash.replace(/^#\/?/, '').split('/'); return { p: Object.hasOwn(VISTAS, p) ? p : PAI[p] || 'inicio', id: id || '' }; };
let ultima = '';
function render() {
  const cont = $('#conteudo'); if (!cont) return;
  if (S.prontos.size < COLECOES.length || S.migrando) { cont.innerHTML = `<div class="carregando dentro"><img src="img/lua.png" alt="" class="lua-gira">${S.migrando ? '<p>Arrumando seus dados…</p>' : ''}</div>`; return; }
  montarNav();
  const r = rota(), ch = `${r.p}/${r.id}`, f = document.activeElement, fid = cont.contains(f) && f.id ? f.id : '', sel = fid && f.selectionStart !== undefined ? f.selectionStart : null, txt = f?.closest?.('[data-form]') && cont.contains(f) ? f.value : null;
  cont.innerHTML = VISTAS[r.p](r.id);
  if (ch !== ultima) { cont.classList.remove('entra'); void cont.offsetWidth; cont.classList.add('entra'); ultima = ch; }
  if (fid) { const n = document.getElementById(fid); if (n) { n.focus({ preventScroll: true }); try { if (sel !== null) n.setSelectionRange(sel, sel); } catch {} } } else if (txt !== null) { const n = $('[data-form] input', cont); if (n) { n.value = txt; n.focus({ preventScroll: true }); } }
  const aba = PAI[r.p] || r.p, embaixo = cad.ordemNav().slice(0, 4).includes(aba);
  $$('[data-nav]').forEach((a) => { if (a.dataset.nav === aba || (a.dataset.nav === 'mais' && !embaixo)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('.fab').hidden = !['inicio', 'agenda'].includes(r.p) || (r.p === 'inicio' && !encsAbertas().length);
  document.title = `${{ inicio: 'Início', config: 'Configurações', encomenda: 'Encomenda', cliente: 'Cliente' }[r.p] || cad.NAV_INFO[r.p]} · Eclipse`;
}
amb.render = render;
let agendado = false;
const renderJa = () => { if (agendado) return; agendado = true; queueMicrotask(() => { agendado = false; indexar(); render(); $$('.fundo-modal').forEach((m) => m.atualizar?.()); }); };
addEventListener('hashchange', () => { UI.navs++; $$('.fundo-modal').forEach((m) => m.fechar()); render(); scrollTo(0, 0); });

/* ================= Ações ================= */
async function sair() { if (!await confirmar('Os dados guardados neste aparelho são apagados. Na nuvem continua tudo.', 'Sair', { perigo: false, titulo: 'Sair do app?' })) return; await amb.store.sair(); }
const calIr = (d) => { UI.calMes = new Date(d.getFullYear(), d.getMonth(), 1); };
const acoes = {
  ...enc.acoes, ...merc.acoes, ...fin.acoes, ...cad.acoes, sair, 'menu-mais': menuMais,
  entrar: async (b) => { b.disabled = true; try { await amb.store.entrar(); } catch (e) { console.error(e); telaEntrar('Não deu para entrar. Tente de novo.'); } finally { b.disabled = false; } },
  tema: () => aplicarTema(temaAtual() === 'escuro' ? 'claro' : 'escuro'), ir: (b) => { location.hash = b.dataset.v; },
  voltar: (b, ev) => { ev.preventDefault(); if (UI.navs > 0) history.back(); else location.hash = b.dataset.padrao || '#/'; },
  'cal-mes': (b) => { UI.calMes = new Date(UI.calMes.getFullYear(), UI.calMes.getMonth() + +b.dataset.v, 1); render(); }, 'cal-hoje': () => { calIr(new Date()); UI.calSel = hoje(); render(); }, 'cal-dia': (b) => { UI.calSel = b.dataset.d; calIr(pISO(b.dataset.d)); render(); },
};
const fazendo = new Set();
document.addEventListener('click', async (ev) => {
  const b = ev.target.closest('[data-acao]'); if (!b || b.closest('#camada') || b.disabled) return;
  const a = b.dataset.acao; if (!Object.hasOwn(acoes, a) || fazendo.has(a)) return;
  fazendo.add(a); try { await acoes[a](b, ev); } catch (e) { falha(e); } finally { fazendo.delete(a); }
});
document.addEventListener('submit', async (ev) => {
  ev.preventDefault(); const f = ev.target.closest('[data-form="etapa"]'); if (!f) return;
  const nome = f.nome.value.trim(); if (!nome) return; f.nome.value = ''; try { await enc.novaEtapa(nome); } catch (e) { falha(e); }
});
document.addEventListener('input', (ev) => {
  const v = ev.target.value;
  if (ev.target.id === 'busca-cli') { UI.buscaCli = v; $('#lista-cli').innerHTML = cad.listaClientes(); }
  if (ev.target.id === 'busca-item') { UI.buscaItem = v; $('#grade-itens').innerHTML = merc.gradeItens(); }
  if (ev.target.id === 'busca-sab') { UI.buscaSab = v; $('#grade-sab').innerHTML = cad.gradeSabores(); }
});

/* ================= Entrada ================= */
function telaEntrar(erro = '') { $('#app').innerHTML = `<div class="entrar"><div class="entrar-card">${logo()}<button class="btn-google" data-acao="entrar">${GOOGLE} Entrar com Google</button>${erro ? `<p class="erro">${esc(erro)}</p>` : ''}</div></div>`; }
// Primeira abertura da versão nova: passa os dados antigos, com tudo já vindo da nuvem.
async function migrarSePreciso() {
  if (S.migrando || S.prontos.size < COLECOES.length || S.daNuvem.size < COLECOES.length || S.config.some((c) => c.id === 'app' && c.versao >= VERSAO)) return;
  S.migrando = true; render();
  try { await gravar(S.config.some((c) => c.id === 'app' && c.versao >= 2) ? montarV3(S) : montarMigracao(S)); } catch (e) { console.error(e); aviso('Não deu para atualizar os dados. Abra de novo com internet.', true); return; }
  S.migrando = false; renderJa();
}
let ouvindo = false, negado = '';
function iniciar() {
  montarCasca(); render(); if (ouvindo) return; ouvindo = true;
  COLECOES.forEach((c) => amb.store.ouvir(c, (lista, cache) => { if (lista) S[c] = lista; S.prontos.add(c); if (!cache) S.daNuvem.add(c); renderJa(); migrarSePreciso(); }, (e) => { console.error(e); aviso('Não deu para ler os dados. Entre de novo.', true); }));
}
// Outra aba com a versão antiga aberta trava o banco deste aparelho: depois de 9 s, explica o que fazer.
setTimeout(() => { const p = $('#app .carregando p'); if (p) p.textContent = 'Está demorando. Feche as outras abas do Eclipse e abra de novo.'; }, 9000);
(async () => {
  try { amb.store = await abrirStore(); } catch (e) { console.error(e); $('#app').innerHTML = '<div class="entrar"><div class="entrar-card"><p>Não deu para carregar. Confira a internet e abra de novo.</p></div></div>'; return; }
  amb.store.aoMudarUsuario(async (u) => {
    if (!u) { S.user = null; if (!ouvindo) telaEntrar(negado); return; }
    let ok; try { ok = await amb.store.acesso(u.email); } catch (e) { console.warn(e); ok = true; } // sem internet: quem protege são as regras do Firebase
    if (!ok) { negado = 'Este e-mail não tem acesso ao app.'; telaEntrar(negado); try { await amb.store.sair(true); } catch {} return; }
    S.user = u; iniciar();
  });
  if (MODO_NUVEM && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

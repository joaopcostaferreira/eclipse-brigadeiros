// Financeiro: balanço do mês, entradas, saídas, desperdício e o histórico de vendas.
import * as C from './calc.js';
import { somar } from './store.js';
import { doce, prodSvg, iconePeloNome } from './arte.js';
import { $, esc, brl, num, r2, decFixo, hoje, fNum, fLonga, fQtd, normal, pct, plural, maius, MESES, pISO, dataOk, I, S, UI, amb, contas, titulo, encsAbertas, por, mudar, apagar, gravar, aviso, abrirModal, confirmar, travado, vazio, segs, campo, inpR$, encCard } from './base.js';
import { fCompra } from './mercado.js';

export const CATS_SAIDA = ['Ingredientes', 'Embalagens', 'Tráfego pago', 'Contas de casa', 'Equipamentos', 'Entrega', 'Outros'];
const doMes = (k) => S.movimentos.filter((m) => String(m.data).startsWith(k));
const mesNome = (k) => maius(MESES[+k.slice(5, 7) - 1]);
const somaMes = (k, n) => { const d = pISO(`${k}-01`); return C.iso(new Date(d.getFullYear(), d.getMonth() + n, 1)).slice(0, 7); };

export function vFinanceiro() {
  const vendas = UI.abaFin === 'vendas';
  return `<div class="cabeca"><div><h1>Financeiro</h1></div>${vendas ? `<button class="btn peq prim" data-acao="nova-venda">${I.mais} Lançar venda</button>` : ''}</div>
    ${segs('aba-fin', UI.abaFin, [['mes', 'Balanço'], ['vendas', 'Vendas']])}${vendas ? vVendas() : vMes()}`;
}
function vMes() {
  const k = UI.mes, l = doMes(k), b = C.balanco(l), cats = C.gastosPorCategoria(l), maior = cats[0]?.[1] || 1;
  const encs = S.encomendas.filter((e) => e.entregue && String(e.entregueEm || e.dataEntrega).startsWith(k)).map(contas); const lucro = encs.filter((c) => !c.incompleto).reduce((a, c) => a + c.lucro, 0); const semCusto = encs.filter((c) => c.incompleto).length;
  const aReceber = S.encomendas.reduce((a, e) => a + contas(e).aReceber, 0);
  const dias = {}; [...l].sort((a, z) => String(z.data).localeCompare(String(a.data)) || String(z.criadoEm).localeCompare(String(a.criadoEm))).forEach((m) => (dias[m.data] = dias[m.data] || []).push(m));
  return `<div class="mes-nav"><button class="icone-btn" data-acao="fin-mes" data-v="-1" aria-label="Mês anterior">${I.voltar}</button><h2>${mesNome(k)} <small>${k.slice(0, 4)}</small></h2><button class="icone-btn" data-acao="fin-mes" data-v="1" aria-label="Próximo mês">${I.prox}</button></div>
    <section class="saldo ${b.saldo < 0 ? 'neg' : ''}"><small>Sobrou no mês</small><b>${brl(b.saldo)}</b><div class="es"><span class="e">${I.entrou}<i>Entrou<b>${brl(b.entrou)}</b></i></span><span class="s">${I.saiu}<i>Saiu<b>${brl(b.saiu)}</b></i></span></div></section>
    <div class="dois-btns"><button class="btn entrada" data-acao="fin-entrada">${I.mais} Entrada</button><button class="btn saida" data-acao="fin-saida">${I.menos} Saída</button></div>
    <div class="stats"><div class="stat"><small>Lucro das encomendas</small><b class="${lucro < 0 ? 'vermelho-t' : ''}">${brl(lucro)}</b>${semCusto ? `<em>${semCusto} sem custo, fora da conta</em>` : ''}</div><div class="stat"><small>A receber</small><b>${brl(aReceber)}</b></div><div class="stat ${b.perdas ? 'ruim' : ''}"><small>Desperdício</small><b>${brl(b.perdas)}</b></div></div>
    <div class="grade-2 topo-m">
      <div class="card"><h3>Últimos 6 meses</h3>${grafico(k)}</div>
      <div class="card"><h3>Para onde foi</h3>${cats.length ? `<ul class="cats">${cats.map(([n, v]) => `<li><span>${esc(n)}</span><b>${brl(v)}</b><i style="width:${Math.max(2, (v / maior) * 100)}%"></i></li>`).join('')}</ul>` : '<p class="suave sem">Nenhuma saída neste mês.</p>'}</div>
    </div>
    <h2 class="secao">Movimentos</h2>
    ${Object.keys(dias).length ? Object.entries(dias).map(([d, ms]) => `<div class="bloco"><div class="dia-topo">${dataOk(d) ? maius(fLonga(d)) : 'Sem data'}</div>${ms.map(linhaMov).join('')}</div>`).join('') : vazio('Nada lançado neste mês', 'Compras e recebimentos das encomendas entram aqui sozinhos.', '', 'Maracujá')}`;
}
function linhaMov(m) {
  const t = m.tipo; const e = m.encomendaId && S.encomendas.find((x) => x.id === m.encomendaId);
  const sub = t === 'perda' ? 'Desperdício · já tinha saído na compra' : m.itens?.length ? plural(m.itens.length, 'item', 'itens') : m.variavel ? `Custo variável${e ? ` · ${titulo(e)}` : ''}` : m.sub === 'sinal' ? 'Sinal' : m.categoria || '';
  return `<button class="linha-item mov ${t}" data-acao="mov-ver" data-id="${esc(m.id)}"><span class="ic redondo">${t === 'entrada' ? I.entrou : t === 'perda' ? I.lixo : I.saiu}</span><span class="meio"><strong>${esc(m.desc || 'Lançamento')}</strong><span>${esc(sub)}</span></span><span class="dir"><b>${t === 'entrada' ? '+' : t === 'perda' ? '' : '−'} ${brl(m.valor)}</b></span></button>`;
}
function grafico(k) {
  const ms = [-5, -4, -3, -2, -1, 0].map((n) => somaMes(k, n)).map((x) => [x, C.balanco(doMes(x))]); const max = Math.max(1, ...ms.flatMap(([, b]) => [b.entrou, b.saiu]));
  const h = (v) => (v ? Math.max(3, (v / max) * 100) : 0);
  return `<div class="legenda"><span><i class="g-e"></i>Entrou</span><span><i class="g-s"></i>Saiu</span></div>
    <div class="graf">${ms.map(([x, b]) => `<button data-acao="fin-ir" data-v="${x}" class="${x === k ? 'atual' : ''}" aria-label="${mesNome(x)}: entrou ${brl(b.entrou)}, saiu ${brl(b.saiu)}, sobrou ${brl(b.saldo)}"><span class="barras"><i class="g-e" style="height:${h(b.entrou)}%"></i><i class="g-s" style="height:${h(b.saiu)}%"></i></span><small>${MESES[+x.slice(5) - 1].slice(0, 3)}</small><span class="dica-g"><b>${mesNome(x)}</b>Entrou ${brl(b.entrou)}<br>Saiu ${brl(b.saiu)}<br>Sobrou ${brl(b.saldo)}</span></button>`).join('')}</div>
    <details class="hist"><summary>Ver em tabela</summary><table class="tabela"><thead><tr><th>Mês</th><th class="d">Entrou</th><th class="d">Saiu</th><th class="d">Sobrou</th></tr></thead><tbody>${ms.map(([x, b]) => `<tr><td>${mesNome(x).slice(0, 3)}</td><td class="d">${brl(b.entrou)}</td><td class="d">${brl(b.saiu)}</td><td class="d">${brl(b.saldo)}</td></tr>`).join('')}</tbody></table></details>`;
}

/* ---------- Lançar e ver ---------- */
function fMov(tipo, m0 = null) {
  const ent = tipo === 'entrada'; const F = m0 || { data: hoje(), categoria: ent ? 'Outras entradas' : 'Outros' };
  const cats = ent ? ['Outras entradas', 'Encomendas'] : CATS_SAIDA; if (F.categoria && !cats.includes(F.categoria)) cats.push(F.categoria);
  const encs = ent ? [] : encsAbertas(); let cat = F.categoria, tocou = false;
  const m = abrirModal({ titulo: m0 ? 'Editar lançamento' : ent ? 'Entrada' : 'Gasto avulso', peq: true, corpo: `${campo('mv-v', 'Valor', inpR$('mv-v', m0 ? decFixo(m0.valor) : ''))}${campo('mv-n', ent ? 'De onde veio' : 'O que foi', `<input id="mv-n" value="${esc(F.desc || '')}" autocomplete="off" maxlength="100" placeholder="${ent ? 'Ex.: venda na rua' : 'Ex.: conta de luz, anúncio'}">`)}
    ${ent ? '' : `<div class="campo"><span class="rot">Tipo</span><div class="chips">${cats.map((c) => `<button type="button" class="chip sem-cor" data-m="cat" data-v="${esc(c)}" aria-pressed="${c === cat}">${esc(c)}</button>`).join('')}</div></div>`}
    ${campo('mv-d', 'Dia', `<input id="mv-d" type="date" value="${esc(F.data)}">`)}
    ${!ent && !m0 && encs.length ? campo('mv-e', 'É de alguma encomenda? (opcional)', `<select id="mv-e"><option value="">Não, é geral</option>${encs.map((e) => `<option value="${esc(e.id)}">${esc(titulo(e))}</option>`).join('')}</select>`, 'Se escolher, desconta do lucro dela.') : ''}`,
  pe: '<span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Salvar</button>' });
  m.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return;
    if (b.dataset.m === 'cat') { cat = b.dataset.v; tocou = true; m.querySelectorAll('[data-m="cat"]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }
    if (b.dataset.m === 'ok') {
      const valor = r2(num($('#mv-v', m).value)), data = $('#mv-d', m).value, desc = $('#mv-n', m).value.trim(); if (!(valor > 0)) return aviso('Escreva o valor'); if (!dataOk(data)) return aviso('Escolha o dia');
      const enc = $('#mv-e', m)?.value || '';
      travado(b, async () => { await gravar(m0 ? mudar('movimentos', m0.id, { valor, data, desc: desc || cat, categoria: cat }) : por('movimentos', { tipo, valor, data, desc: desc || cat, categoria: cat, encomendaId: enc, ...(enc ? { variavel: true } : {}) })); m.fechar(); UI.mes = data.slice(0, 7); amb.render(); aviso(m0 ? 'Lançamento salvo' : ent ? 'Entrada lançada' : 'Gasto lançado'); });
    }
  });
  // O nome já sugere o tipo; se a pessoa escolheu um, vale a escolha dela.
  if (!ent && !m0) $('#mv-n', m).addEventListener('input', (ev) => { if (tocou) return; const c = palpite(ev.target.value); cat = c; m.querySelectorAll('[data-m="cat"]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === c)); });
  setTimeout(() => $('#mv-v', m)?.focus(), 60);
}
const PALPITES = [[/luz|energia|agua|gas\b|internet|aluguel|telefone|celular/, 'Contas de casa'], [/trafego|anuncio|ads|impulsion|instagram|facebook|meta\b/, 'Tráfego pago'], [/gasolina|uber|motoboy|frete|entrega|moto\b|onibus/, 'Entrega'], [/panela|forma\b|balanca|porcionad|espatula|fogao|geladeira|batedeira|equipamento/, 'Equipamentos'], [/caixa|laco|fita|forminha|embalagem|sacola|adesivo|etiqueta|tag\b/, 'Embalagens'], [/leite|chocolate|coco|granulado|ingrediente|mercado|morango|acucar|manteiga/, 'Ingredientes']];
const palpite = (t) => { const n = normal(t); return PALPITES.find(([r]) => r.test(n))?.[1] || 'Outros'; };
function fSaida() {
  const m = abrirModal({ titulo: 'Saída', peq: true, corpo: `<div class="dois-tiles"><button type="button" class="tile" data-m="itens"><span class="cc-ics">${['lata', 'pacote', 'morango'].map(prodSvg).join('')}</span><b>Compra de itens</b><small>vai para o estoque</small></button><button type="button" class="tile" data-m="avulso"><span class="tile-ic">${I.nota}</span><b>Gasto avulso</b><small>luz, anúncio, gasolina…</small></button></div>` });
  m.addEventListener('click', (ev) => { const b = ev.target.closest('[data-m]'); if (b?.dataset.m === 'itens') { m.fechar(); fCompra('livre'); } if (b?.dataset.m === 'avulso') { m.fechar(); fMov('saida'); } });
}
function verMov(id) {
  const m0 = S.movimentos.find((x) => x.id === id); if (!m0) return; const e = m0.encomendaId && S.encomendas.find((x) => x.id === m0.encomendaId);
  const editavel = m0.tipo !== 'perda' && !m0.itens?.length;
  const m = abrirModal({ titulo: m0.tipo === 'entrada' ? 'Entrada' : m0.tipo === 'perda' ? 'Desperdício' : 'Saída', peq: true, corpo: `<div class="valor-grande ${m0.tipo}"><small>${esc(m0.desc)}</small><b>${brl(m0.valor)}</b><small>${maius(fLonga(m0.data))}</small></div>
    ${m0.itens?.length ? `<ul class="doces-lista">${m0.itens.map((i) => `<li>${prodSvg(i.icone || iconePeloNome(i.nome, i.grupo))}<span><strong>${esc(i.nome)}</strong><small>${i.produtoId ? fQtd(i.qtd, i.un) : ''}</small></span><em>${num(i.pac) > 1 ? `${num(i.pac)}×` : ''}</em><b>${brl(i.valor)}</b></li>`).join('')}</ul>` : ''}
    ${e ? `<a class="btn peq" href="#/encomenda/${esc(e.id)}" data-m="fechar">Ver ${esc(titulo(e))}</a>` : ''}`,
  pe: `<button type="button" class="btn perigo" data-m="apagar">${I.lixo} Apagar</button><span class="resumo"></span>${editavel ? `<button type="button" class="btn prim" data-m="editar">${I.lapis} Editar</button>` : ''}` });
  m.addEventListener('click', async (ev) => { const b = ev.target.closest('[data-m]'); if (b?.dataset.m === 'editar') { m.fechar(); fMov(m0.tipo, m0); } if (b?.dataset.m === 'apagar') { if (await apagarMov(id)) m.fechar(); } });
}
// Apagar um lançamento desfaz o que ele fez: compra tira do estoque, desperdício devolve, gasto digitado volta a ficar em aberto.
export async function apagarMov(id) {
  const m = S.movimentos.find((x) => x.id === id); if (!m) return false; const lotes = S.lotes.filter((l) => l.movId === id); const usado = lotes.some((l) => num(l.resta) < num(l.qtd) - C.EPS);
  if (!await confirmar(`Apagar <b>${esc(m.desc)}</b>, ${brl(m.valor)}?${lotes.length ? `<br>O que sobrou desta compra também sai do estoque.${usado ? ' O que já foi usado continua no custo das encomendas.' : ''}` : m.tipo === 'perda' ? '<br>O item volta para o estoque.' : ''}`, 'Apagar')) return false;
  const ops = [apagar('movimentos', id), lotes.map((l) => apagar('lotes', l.id))];
  if (m.tipo === 'perda' && S.lotes.some((l) => l.id === m.loteId)) ops.push(mudar('lotes', m.loteId, { resta: somar(num(m.qtd)) }));
  S.encomendas.filter((e) => (e.extras || []).some((x) => x.pago === id)).forEach((e) => ops.push(mudar('encomendas', e.id, { extras: e.extras.map((x) => (x.pago === id ? { ...x, pago: '' } : x)) })));
  try { await gravar(ops); aviso('Lançamento apagado'); return true; } catch (e) { console.error(e); aviso('Não deu para apagar. Tente de novo.', true); return false; }
}

/* ================= Vendas ================= */
function vVendas() {
  const ent = S.encomendas.filter((e) => e.entregue); const anos = [...new Set([new Date().getFullYear(), ...ent.map((e) => +String(e.dataEntrega).slice(0, 4))])].filter(Boolean).sort((a, b) => b - a);
  const doAno = ent.filter((e) => String(e.dataEntrega).startsWith(String(UI.ano))).sort((a, b) => C.porEntrega(b, a)); const cs = doAno.map((e) => [e, contas(e)]);
  const com = cs.filter(([, c]) => !c.incompleto); const t = { v: cs.reduce((a, [, c]) => a + c.venda, 0), q: cs.reduce((a, [, c]) => a + c.qtd, 0), l: com.reduce((a, [, c]) => a + c.lucro, 0), vc: com.reduce((a, [, c]) => a + c.venda, 0) };
  const meses = {}; cs.forEach(([e, c]) => { const k = String(e.dataEntrega).slice(0, 7); (meses[k] = meses[k] || []).push([e, c]); });
  const top = {}; doAno.forEach((e) => C.linhasDoces(e, S.cat).forEach((i) => { top[i.nome] = (top[i.nome] || 0) + i.qtd; })); const tl = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return `${anos.length > 1 ? segs('ano', String(UI.ano), anos.map((a) => [String(a), String(a)])) : ''}
    <div class="stats"><div class="stat"><small>Vendido em ${UI.ano}</small><b>${brl(t.v)}</b></div><div class="stat"><small>Encomendas</small><b>${doAno.length}</b></div><div class="stat"><small>Doces</small><b>${t.q.toLocaleString('pt-BR')}</b></div></div>
    <div class="stats dois" style="margin-top:10px"><div class="stat lucro"><small>Lucro</small><b>${com.length ? brl(t.l) : '—'}</b>${com.length < cs.length ? `<em>${plural(cs.length - com.length, 'venda antiga sem custo', 'vendas sem custo')}, fora da conta</em>` : ''}</div><div class="stat"><small>Margem</small><b>${t.vc ? pct(t.l / t.vc) : '—'}</b></div></div>
    ${tl.length ? `<h2 class="secao">Mais vendidos</h2><div class="podio">${tl.map(([n, q]) => `<div>${doce(n)}<b>${q.toLocaleString('pt-BR')}</b><small>${esc(n)}</small></div>`).join('')}</div>` : ''}
    ${Object.keys(meses).sort().reverse().map((k) => `<h2 class="secao">${mesNome(k)} <span class="cont">${brl(meses[k].reduce((a, [, c]) => a + c.venda, 0))}</span></h2><div class="lista">${meses[k].map(([e]) => encCard(e, true)).join('')}</div>`).join('') || vazio(`Nenhuma venda em ${UI.ano}`, 'Quando uma encomenda é entregue, ela vem para cá.')}`;
}

export const acoes = {
  'aba-fin': (b) => { UI.abaFin = b.dataset.v; amb.render(); }, ano: (b) => { UI.ano = +b.dataset.v; amb.render(); },
  'fin-mes': (b) => { UI.mes = somaMes(UI.mes, +b.dataset.v); amb.render(); }, 'fin-ir': (b) => { UI.mes = b.dataset.v; amb.render(); },
  'fin-entrada': () => fMov('entrada'), 'fin-saida': () => fSaida(), 'gasto-avulso': () => fMov('saida'), 'mov-ver': (b) => verMov(b.dataset.id), 'mov-apagar': (b) => apagarMov(b.dataset.id),
};
export { fNum };

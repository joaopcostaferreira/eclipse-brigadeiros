// Encomenda: tela, formulário e as etapas (orçamento, sinal, compra, massas, embalagem e entrega).
import * as C from './calc.js';
import { somar, novoId } from './store.js';
import { doce, caixaSrc, prodSvg, iconePeloNome } from './arte.js';
import { ETAPAS } from './migrar.js';
import { $, $$, esc, brl, num, r2, decFixo, hoje, fNum, fCurta, fLonga, fPeso, fQtd, pct, normal, plural, relativo, diasAte, dataOk, I, S, ctx, contas, CORES, corHex, swatch, titulo, catsOrdenadas, persOrdenadas, porNome, por, mudar, apagar, gravar, aviso, abrirModal, confirmar, travado, vazio, passo, campo, inpR$, bandeja, copiar, linkZap } from './base.js';
import { fCompra, escolherItem, etapasCom, marcarEtapa, temQtd } from './mercado.js';
import { fPers } from './cadastro.js';

const IC_ETAPA = { orcamento: I.nota, sinal: I.sinal, compra: I.mercado, massa: I.panela, enrolar: I.enrolar, embalar: I.caixa, entrega: I.moto };
const achar = (id) => S.encomendas.find((e) => e.id === id);
const lotesOps = (saldo) => Object.entries(saldo).filter(([id, q]) => Math.abs(q) > C.EPS && S.lotes.some((l) => l.id === id)).map(([id, q]) => mudar('lotes', id, { resta: somar(q) }));
const negativo = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, -v]));
const recebimentos = (e) => S.movimentos.filter((m) => m.encomendaId === e.id && m.tipo === 'entrada').sort((a, b) => String(a.data).localeCompare(b.data));
export const formaCor = (cores) => (cores || []).map(corHex).find((h) => h.startsWith('#'));

/* ================= Tela ================= */
export function vEncomenda(id) {
  const e = achar(id);
  if (!e) return `<a class="voltar" href="#/">${I.voltar} Início</a>${vazio('Encomenda não encontrada', 'Ela pode ter sido apagada.')}`;
  const c = contas(e), n = diasAte(e.dataEntrega), cli = S.cli[e.clienteId];
  const prox = e.entregue ? -1 : (e.etapas || []).findIndex((x) => !x.feito);
  const faltam = c.faltaItens;
  const dica = { orcamento: 'Copiar a mensagem', sinal: `Sugestão: ${brl(c.venda * num(S.conf.sinalPct) / 100)}`, compra: !faltam && c.semReceita.length && !e.baixa?.doce ? 'Faltam receitas para montar a lista' : faltam ? `${plural(faltam, 'item para comprar', 'itens para comprar')}` : 'Tem tudo no estoque', massa: 'Tira os ingredientes do estoque', embalar: 'Tira as embalagens do estoque', entrega: c.aReceber ? `Receber ${brl(c.aReceber)}` : 'Já está paga' };
  const linhaEtapa = (x, i) => `<li class="${x.feito ? 'ok' : i === prox ? 'agora' : ''}">
      <button class="bola" data-acao="etapa" data-i="${i}" aria-pressed="${!!x.feito}" aria-label="${x.feito ? 'Desmarcar' : 'Fazer'} ${esc(x.nome)}">${x.feito ? I.check : IC_ETAPA[x.tipo] || I.check}</button>
      <button class="et-corpo" data-acao="etapa-abrir" data-i="${i}"><strong>${esc(x.nome)}</strong><small>${x.feito ? fCurta(x.em) : dica[x.tipo] || ''}</small></button>
      ${ETAPAS.some(([k]) => k === x.tipo) ? '' : `<button class="x-btn" data-acao="etapa-del" data-i="${i}" aria-label="Tirar etapa">${I.x}</button>`}</li>`;
  const doces = (e.itens || []).filter((i) => num(i.qtd));
  const pagas = recebimentos(e);
  const partes = [['Ingredientes', c.ingredientes, 'p1'], ['Embalagem e outros', c.embalagens, 'p2'], ['Custo variável', c.variavel, 'p3'], ['Lucro', Math.max(0, c.lucro), 'p4']].filter((p) => p[1] > 0.004);
  const soma = partes.reduce((a, p) => a + p[1], 0) || 1;

  return `<a class="voltar" href="#/" data-acao="voltar" data-padrao="#/">${I.voltar} Voltar</a>
    <section class="enc-topo">
      ${bandeja(e, 8, 2)}
      <div class="enc-tit"><div class="selos">${e.entregue ? `<span class="selo ouro">Entregue ${fCurta(e.entregueEm)}</span>` : n < 0 ? `<span class="selo alerta">Atrasada ${plural(-n, 'dia', 'dias')}</span>` : `<span class="selo rosa">${relativo(e.dataEntrega)}</span>`}${c.venda ? (c.quitada ? '<span class="selo verde">Paga</span>' : c.recebido ? `<span class="selo ouro">Sinal ${brl(c.recebido)}</span>` : '<span class="selo">A receber</span>') : ''}</div>
        <h1>${esc(titulo(e))}</h1>
        <p>${fLonga(e.dataEntrega)}${e.horaEntrega ? ` às ${esc(e.horaEntrega)}` : ''}${cli && e.titulo ? ` · <a href="#/cliente/${esc(cli.id)}">${esc(cli.nome)}</a>` : cli ? ` · <a href="#/cliente/${esc(cli.id)}">ver cliente</a>` : ''}</p>
        <div class="tres"><span><b>${C.r2(c.qtd).toLocaleString('pt-BR')}</b>doces</span><span><b>${brl(c.venda)}</b>valor</span><span>${c.incompleto ? '<b class="falta">?</b>lucro' : `<b class="${c.lucro < 0 ? 'vermelho-t' : 'verde-t'}">${brl(c.lucro)}</b>lucro`}</span></div>
      </div>
    </section>
    <div class="linha-btns rolagem">
      <button class="btn ouro" data-acao="orcamento">${I.copiar} Orçamento</button>
      ${e.entregue ? '' : `<button class="btn" data-acao="comprar" data-escopo="${esc(e.id)}">${I.mercado} Compras${faltam ? `<i class="conta">${faltam}</i>` : ''}</button>`}
      <button class="btn" data-acao="custo-var">${I.mais} Custo variável</button>
      <button class="btn" data-acao="enc-editar">${I.lapis} Editar</button>
      <button class="btn" data-acao="enc-repetir">${I.repetir} Repetir</button>
    </div>
    <div class="grade-2">
      <div class="card"><h3>Etapas <span class="dir">${c.feitas} de ${c.total}</span></h3>
        <ol class="trilha">${(e.etapas || []).map(linhaEtapa).join('')}</ol>
        <form class="add-linha" data-form="etapa"><input class="inp" name="nome" placeholder="Outra etapa" aria-label="Outra etapa" autocomplete="off" maxlength="60"><button class="btn peq" aria-label="Adicionar etapa">${I.mais}</button></form></div>
      <div class="pilha-cards">
        <div class="card"><h3>O que vai</h3>
          ${doces.length || e.caixas?.length ? '' : '<p class="suave sem">Nenhum doce ainda. Toque em Editar.</p>'}
          <ul class="doces-lista">${doces.map((i) => `<li>${doce(i.nome, '', formaCor(e.cores))}<span><strong>${esc(i.nome)}</strong><small>${brl(i.precoUnit)} cada</small></span><em>${num(i.qtd)}×</em><b>${brl(num(i.qtd) * num(i.precoUnit))}</b></li>`).join('')}
          ${(e.caixas || []).map((x) => `<li>${`<img class="cx-mini" src="${caixaSrc(num(x.un), nomesCaixa(x), formaCor(e.cores))}" alt="">`}<span><strong>Caixinha de ${num(x.un)}</strong><small>${esc((x.sabores || []).map((s) => `${num(s.qtd)} ${s.nome}`).join(', ') || 'sabores a combinar')}</small></span><em>${num(x.qtd)}×</em><b>${brl(num(x.qtd) * C.valorCaixa(x))}</b></li>`).join('')}
          ${(e.pers || []).map((p) => { const k = C.contaPers(p, c.qtd); return `<li>${doce(p.nome)}<span><strong>${esc(p.nome)}</strong><small>em ${plural(k.qtd, 'doce', 'doces')} · ${brl(p.valor)} a cada ${num(p.cada)}</small></span><em></em><b>${brl(k.valor)}</b></li>`; }).join('')}
          ${(e.extras || []).map((x) => `<li>${prodSvg(S.prod[x.produtoId]?.icone || iconePeloNome(x.desc, 'encomenda'))}<span><strong>${esc(x.desc || 'Extra')}</strong><small>${x.produtoId ? 'do supermercado' : num(x.custo) ? `custo ${brl(x.custo)}` : ''}</small></span><em>${x.produtoId ? `${num(x.qtd)}×` : ''}</em><b>${num(x.cobrado) ? brl(x.cobrado) : '—'}</b></li>`).join('')}</ul>
          ${e.cores?.length ? `<div class="chips-cor">${e.cores.map((k) => `<span>${swatch(k)}${esc(k)}</span>`).join('')}</div>` : ''}
          ${c.peso ? `<p class="dica">${fPeso(c.peso)} de massa no total</p>` : ''}${e.obs ? `<p class="obs">${esc(e.obs)}</p>` : ''}</div>
        <div class="card"><h3>Dinheiro</h3>
          ${c.venda > 0 && !c.incompleto ? `<div class="fatia" role="img" aria-label="${partes.map((p) => `${p[0]} ${brl(p[1])}`).join(', ')}">${partes.map((p) => `<i class="${p[2]}" style="flex:${p[1] / soma}"></i>`).join('')}</div>` : ''}
          <div class="contas">
            ${c.desconto ? `<div><span>Desconto</span><span>− ${brl(c.desconto)}</span></div>` : ''}
            <div class="forte"><span>Valor</span><span>${brl(c.venda)}</span></div>
            <div><span><i class="pt p1"></i>Ingredientes</span><span>${brl(c.ingredientes)}</span></div>
            ${c.embalagens ? `<div><span><i class="pt p2"></i>Embalagem e outros</span><span>${brl(c.embalagens)}</span></div>` : ''}
            ${c.vars.map((v) => `<div><span><i class="pt p3"></i>${esc(v.desc)}<button class="x-btn" data-acao="mov-apagar" data-id="${esc(v.id)}" aria-label="Apagar ${esc(v.desc)}">${I.x}</button></span><span>${brl(v.valor)}</span></div>`).join('')}
            <div class="total ${c.lucro < 0 ? 'neg' : 'lucro'}"><span><i class="pt p4"></i>Lucro${c.incompleto || !c.venda ? '' : ` <small>${pct(c.margem)}</small>`}</span><span>${c.incompleto ? '<span class="falta">custo não informado</span>' : brl(c.lucro)}</span></div>
          </div>
          ${c.incompleto && c.semReceita.length && !e.baixa?.doce ? `<p class="dica">Sem receita nem custo: ${esc(c.semReceita.join(', '))}. <a href="#/sabores">Completar</a></p>` : ''}
          ${c.semPreco.length ? `<p class="dica">Sem preço no supermercado: ${esc(c.semPreco.join(', '))}.</p>` : ''}
          <ul class="receb">${pagas.map((m) => `<li><span>${m.sub === 'sinal' ? 'Sinal' : 'Recebido'}<small>${fNum(m.data)}</small></span><b class="verde-t">${brl(m.valor)}</b><button class="x-btn" data-acao="mov-apagar" data-id="${esc(m.id)}" aria-label="Apagar recebimento">${I.x}</button></li>`).join('')}
          ${c.aReceber > 0 ? `<li class="falta-rec"><span>Falta receber</span><b>${brl(c.aReceber)}</b><button class="btn peq" data-acao="receber">Recebi</button></li>` : ''}</ul></div>
      </div>
    </div>
    <div class="fim">${e.entregue ? '<button class="btn peq" data-acao="enc-desfazer">Desfazer entrega</button>' : ''}<button class="btn perigo peq" data-acao="enc-apagar">${I.lixo} Apagar encomenda</button></div>`;
}
const nomesCaixa = (x) => (x.sabores || []).flatMap((s) => Array(Math.min(60, num(s.qtd))).fill(s.nome)).slice(0, num(x.un));

/* ================= Etapas ================= */
async function abrirEtapa(e, i, bola) {
  const x = e.etapas[i]; if (!x) return;
  if (bola && x.feito) return desmarcar(e, x, i);
  if (x.tipo === 'orcamento') return fOrcamento(e.id);
  if (x.tipo === 'compra') return fCompra(e.id);
  if (x.feito) return x.tipo === 'entrega' ? fResultado(e.id) : undefined;
  if (x.tipo === 'sinal') return fSinal(e.id);
  if (x.tipo === 'entrega') return fEntrega(e.id);
  if (x.tipo === 'massa') return baixar(e, 'doce', 'massa');
  if (x.tipo === 'embalar') return baixar(e, 'encomenda', 'embalar');
  await gravar(mudar('encomendas', e.id, { etapas: e.etapas.map((y, j) => (j === i ? { ...y, feito: true, em: hoje() } : y)) }));
}
async function desmarcar(e, x, i) {
  const etapas = e.etapas.map((y, j) => (j === i ? { ...y, feito: false, em: '' } : y));
  if (x.tipo === 'entrega') return desfazerEntrega(e);
  if (x.tipo === 'sinal') {
    const s = recebimentos(e).filter((m) => m.sub === 'sinal');
    if (s.length && !await confirmar(`O recebimento de <b>${brl(s.reduce((a, m) => a + num(m.valor), 0))}</b> também sai do Financeiro.`, 'Desmarcar')) return;
    return gravar(mudar('encomendas', e.id, { etapas }), s.map((m) => apagar('movimentos', m.id)));
  }
  const g = { massa: 'doce', embalar: 'encomenda' }[x.tipo];
  if (g && e.baixa?.[g] && !e.baixa[g].antiga) { const { volta: v, muda } = C.desfazerBaixa(e, [g]); await gravar(mudar('encomendas', e.id, { etapas, ...muda }), lotesOps(v)); return aviso('Voltou para o estoque'); }
  await gravar(mudar('encomendas', e.id, { etapas }));
}
async function baixar(e, grupo, tipo) {
  if (e.baixa?.[grupo]) return gravar(marcarEtapa(e, tipo));
  const plano = Object.entries(ctx().plano.porEnc[e.id] || {}).filter(([, a]) => a.grupo === grupo); const falta = plano.filter(([, a]) => a.falta > C.EPS);
  if (falta.length && !await confirmar(`No estoque falta:<ul class="falta-ul">${falta.map(([pid, a]) => `<li>${prodSvg(S.prod[pid].icone)}<span>${esc(S.prod[pid].nome)}</span><b>${fQtd(a.falta, S.prod[pid].un)}</b></li>`).join('')}</ul>Se já comprou, lance a compra antes, para o custo e o estoque ficarem certos.`, 'Seguir assim', { perigo: false, titulo: 'Falta no estoque' })) return;
  const r = C.darBaixa(e, [grupo], ctx());
  await gravar(mudar('encomendas', e.id, { etapas: etapasCom(e, tipo), ...r.muda }), lotesOps(negativo(r.usa)));
  aviso(plano.length ? 'Pronto. O que usou saiu do estoque' : 'Etapa concluída');
}

/* ---------- Orçamento ---------- */
export function fOrcamento(id) {
  let e = achar(id); let mexeu = false; const op = { atualizado: num(e.orcEnvios) > 0, sinal: !!S.conf.orcSinal, entrega: !!S.conf.orcEntrega };
  const texto = () => C.textoOrcamento(e, ctx(), { atualizado: op.atualizado, sinal: op.sinal ? r2(contas(e).venda * num(S.conf.sinalPct) / 100) : 0, entrega: op.entrega && e.dataEntrega ? `${fNum(e.dataEntrega)}${e.horaEntrega ? ` às ${e.horaEntrega}` : ''}` : '' });
  const tel = S.cli[e.clienteId]?.telefone; const temZap = !!linkZap(tel);
  const m = abrirModal({ titulo: 'Orçamento', classe: 'orc', corpo: `<div class="chips">${[['atualizado', '“Atualizado” no título'], ['sinal', 'Mostrar o sinal'], ['entrega', 'Mostrar a entrega']].map(([k, t]) => `<button type="button" class="chip sem-cor" data-m="op" data-v="${k}" aria-pressed="${op[k]}">${t}</button>`).join('')}</div>
      <div class="balao"><textarea id="orc-t" aria-label="Mensagem do orçamento" spellcheck="false"></textarea></div><p class="dica">Dá para mexer no texto antes de copiar.</p>`,
  pe: `${temZap ? `<button type="button" class="btn" data-m="zap">${I.zap} WhatsApp</button>` : ''}<span class="resumo"></span><button type="button" class="btn prim" data-m="copiar">${I.copiar} Copiar</button>` });
  const t = $('#orc-t', m); const altura = () => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 4}px`; };
  const por1 = () => { t.value = texto(); mexeu = false; altura(); }; por1(); setTimeout(altura, 50);
  t.addEventListener('input', () => { mexeu = true; altura(); });
  const enviado = () => { e = achar(id) || e; return gravar(mudar('encomendas', id, { orcEnvios: somar(1), etapas: etapasCom(e, 'orcamento') })); };
  m.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return;
    if (b.dataset.m === 'op') {
      if (mexeu && !await confirmar('O texto volta ao padrão e perde o que você mudou.', 'Pode trocar', { perigo: false })) return;
      const k = b.dataset.v; op[k] = !op[k]; b.setAttribute('aria-pressed', op[k]); por1();
      if (k !== 'atualizado') gravar(mudar('config', 'app', { orcSinal: op.sinal, orcEntrega: op.entrega }));
    }
    if (b.dataset.m === 'copiar') { const ok = await copiar(t.value); if (!ok) return aviso('Não deu para copiar. Selecione o texto e copie.', true); await enviado(); m.fechar(); aviso('Copiado! É só colar para a cliente'); }
    if (b.dataset.m === 'zap') { window.open(linkZap(tel, t.value), '_blank', 'noopener'); await enviado(); m.fechar(); }
  });
}

/* ---------- Dinheiro que entra ---------- */
function fSinal(id) {
  const e = achar(id), c = contas(e); const base = num(S.conf.sinalPct) || 50; const val = (p) => r2(c.venda * p / 100);
  const m = abrirModal({ titulo: 'Sinal recebido', peq: true, corpo: `<div class="valor-grande"><small>Valor da encomenda</small><b>${brl(c.venda)}</b></div>
    <div class="chips centro">${[...new Set([30, 50, 100, base])].sort((a, b) => a - b).map((p) => `<button type="button" class="chip sem-cor" data-m="p" data-v="${p}" aria-pressed="${p === base}">${p}%</button>`).join('')}</div>
    <div class="lado">${campo('sn-v', 'Quanto recebeu', inpR$('sn-v', decFixo(val(base))))}${campo('sn-d', 'Dia', `<input id="sn-d" type="date" value="${hoje()}" max="${hoje()}">`)}</div>`,
  pe: '<button type="button" class="btn" data-m="sem">Sem sinal</button><span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Recebi</button>' });
  m.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return;
    if (b.dataset.m === 'p') { $('#sn-v', m).value = decFixo(val(+b.dataset.v)); $$('[data-m="p"]', m).forEach((x) => x.setAttribute('aria-pressed', x === b)); }
    if (b.dataset.m === 'sem') travado(b, async () => { await gravar(marcarEtapa(e, 'sinal')); m.fechar(); aviso('Etapa marcada, sem valor'); });
    if (b.dataset.m === 'ok') { const v = r2(num($('#sn-v', m).value)); if (!(v > 0)) return aviso('Escreva o valor'); travado(b, async () => { await gravar(entrada(e, v, $('#sn-d', m).value, 'sinal'), marcarEtapa(achar(id) || e, 'sinal')); m.fechar(); aviso(`${brl(v)} no Financeiro`); }); }
  });
}
const entrada = (e, valor, data, sub) => por('movimentos', { tipo: 'entrada', data: dataOk(data) ? data : hoje(), valor: r2(valor), desc: titulo(e), categoria: 'Encomendas', encomendaId: e.id, sub });
function fReceber(id) {
  const e = achar(id), c = contas(e);
  const m = abrirModal({ titulo: 'Recebi da cliente', peq: true, corpo: `<div class="lado">${campo('rc-v', 'Valor', inpR$('rc-v', decFixo(c.aReceber)))}${campo('rc-d', 'Dia', `<input id="rc-d" type="date" value="${hoje()}" max="${hoje()}">`)}</div>`, pe: '<span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Lançar</button>' });
  m.addEventListener('click', (ev) => { const b = ev.target.closest('[data-m="ok"]'); if (!b) return; const v = r2(num($('#rc-v', m).value)); if (!(v > 0)) return aviso('Escreva o valor'); travado(b, async () => { const et = (e.etapas || []).find((x) => x.tipo === 'sinal'); const sinal = !e.entregue && et && !et.feito; await gravar(entrada(e, v, $('#rc-d', m).value, sinal ? 'sinal' : 'final'), sinal ? marcarEtapa(e, 'sinal') : null); m.fechar(); aviso(`${brl(v)} no Financeiro`); }); });
}
function fCustoVar(id) {
  const e = achar(id);
  const m = abrirModal({ titulo: 'Custo variável', peq: true, corpo: `<p class="dica sem">Algo que não estava previsto. Desconta do lucro desta encomenda e entra nas saídas.</p>${campo('cv-n', 'O que foi', '<input id="cv-n" autocomplete="off" maxlength="80" placeholder="Ex.: caixa extra, gasolina">')}<div class="lado">${campo('cv-v', 'Valor', inpR$('cv-v', ''))}${campo('cv-d', 'Dia', `<input id="cv-d" type="date" value="${hoje()}" max="${hoje()}">`)}</div>`, pe: '<span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Lançar custo</button>' });
  m.addEventListener('click', (ev) => { const b = ev.target.closest('[data-m="ok"]'); if (!b) return; const v = r2(num($('#cv-v', m).value)); if (!(v > 0)) return aviso('Escreva o valor'); travado(b, async () => { const d = $('#cv-d', m).value; await gravar(por('movimentos', { tipo: 'saida', data: dataOk(d) ? d : hoje(), valor: v, desc: $('#cv-n', m).value.trim() || 'Custo variável', categoria: 'Custo variável', encomendaId: e.id, variavel: true })); m.fechar(); aviso('Custo lançado'); }); });
  setTimeout(() => $('#cv-n', m)?.focus(), 60);
}

/* ---------- Entrega ---------- */
// Tudo que acontece na entrega: recebe o que falta, tira do estoque o que ainda não saiu e lança gasto digitado que não foi pago.
function opsEntrega(e, { valor, data }) {
  const ops = []; const r = C.darBaixa(e, C.GRUPOS, ctx());
  if (valor > 0) ops.push(entrada(e, valor, data, 'final'));
  const pend = (e.extras || []).filter((x) => !x.produtoId && num(x.custo) > 0 && !x.pago); let extras = e.extras || [];
  if (pend.length) {
    const movId = novoId();
    ops.push(por('movimentos', { tipo: 'saida', data, valor: r2(pend.reduce((a, x) => a + num(x.custo), 0)), desc: `Gastos: ${titulo(e)}`, categoria: 'Embalagens', itens: pend.map((x) => ({ nome: x.desc || 'Extra', grupo: 'encomenda', icone: iconePeloNome(x.desc, 'encomenda'), pac: 1, qtd: 1, un: 'un', valor: r2(x.custo) })), encomendaId: e.id }, movId));
    extras = extras.map((x) => (pend.includes(x) ? { ...x, pago: movId } : x));
  }
  return { ops: [...ops, ...lotesOps(negativo(r.usa))], muda: { ...r.muda, extras, entregue: true, entregueEm: data, etapas: (e.etapas || []).map((x) => (x.feito ? x : { ...x, feito: true, em: data })) } };
}
function fEntrega(id) {
  const e = achar(id), c = contas(e);
  const falta = Object.values(ctx().plano.porEnc[e.id] || {}).filter((a) => a.falta > C.EPS).length;
  const m = abrirModal({ titulo: 'Entrega', peq: true, corpo: `${bandeja(e, 7, 1)}<div class="valor-grande"><small>${c.recebido ? `Falta receber (já entrou ${brl(c.recebido)})` : 'A receber'}</small><b>${brl(c.aReceber)}</b></div>
    <div class="lado">${campo('en-v', 'Recebi agora', inpR$('en-v', decFixo(c.aReceber)))}${campo('en-d', 'Dia', `<input id="en-d" type="date" value="${hoje()}" max="${hoje()}">`)}</div>
    <p class="dica sem">Ainda não pagou? Deixe 0 e lance depois.</p>
    ${falta ? `<p class="obs alerta">${I.alerta}<span>${plural(falta, 'item usado não foi lançado', 'itens usados não foram lançados')} como compra. O custo entra pelo preço de hoje, mas o gasto não aparece no Financeiro.</span></p>` : ''}
    <div class="contas"><div><span>Gasto total</span><span>${brl(c.custo)}</span></div><div class="total ${c.lucro < 0 ? 'neg' : 'lucro'}"><span>Lucro</span><span>${c.incompleto ? '<span class="falta">custo não informado</span>' : brl(c.lucro)}</span></div></div>`,
  pe: '<span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Confirmar entrega</button>' });
  m.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-m="ok"]'); if (!b) return; const v = r2(num($('#en-v', m).value)); const d = $('#en-d', m).value;
    travado(b, async () => { const at = achar(id); if (!at || at.entregue) return m.fechar(); const o = opsEntrega(at, { valor: v, data: dataOk(d) ? d : hoje() }); await gravar(mudar('encomendas', id, o.muda), o.ops); m.fechar(); setTimeout(() => fResultado(id), 120); });
  });
}
function fResultado(id) {
  const e = achar(id); if (!e) return; const c = contas(e);
  abrirModal({ titulo: 'Entregue!', peq: true, classe: 'festa', corpo: `${bandeja(e, 7, 2)}<h3 class="centro">${esc(titulo(e))}</h3><div class="res-grade"><div><small>Entrou</small><b>${brl(c.recebido)}</b></div><div><small>Gastou</small><b>${brl(c.custo)}</b></div><div class="${c.lucro < 0 ? 'neg' : 'pos'}"><small>Lucro</small><b>${c.incompleto ? '—' : brl(c.lucro)}</b></div></div>${c.incompleto ? '<p class="dica">Sem o custo dos ingredientes não dá para saber o lucro. Cadastre as receitas em Sabores.</p>' : ''}${c.aReceber > 0 ? `<p class="obs alerta">${I.alerta}<span>Ainda falta receber ${brl(c.aReceber)}.</span></p>` : ''}`, pe: '<span class="resumo"></span><button type="button" class="btn prim" data-m="fechar">Fechar</button>' });
}
async function desfazerEntrega(e) {
  const f = recebimentos(e).filter((m) => m.sub === 'final');
  if (!await confirmar(`A encomenda volta para a lista a entregar.${f.length ? ` O recebimento de <b>${brl(f.reduce((a, m) => a + num(m.valor), 0))}</b> feito na entrega sai do Financeiro.` : ''}`, 'Desfazer entrega')) return;
  await gravar(mudar('encomendas', e.id, { entregue: false, entregueEm: '', etapas: etapasCom(e, 'entrega', false) }), f.map((m) => apagar('movimentos', m.id))); aviso('Voltou para a lista a entregar');
}
async function apagarEncomenda(e) {
  const movs = S.movimentos.filter((m) => m.encomendaId === e.id); const some = movs.filter((m) => m.tipo === 'entrada'); const fica = movs.filter((m) => !some.includes(m));
  const val = recebimentos(e).reduce((a, m) => a + num(m.valor), 0);
  if (!await confirmar(`Apagar <b>${esc(titulo(e))}</b>? Não tem como desfazer.${val ? `<br>O que ela pagou (${brl(val)}) sai do Financeiro.` : ''}${fica.length ? '<br>O que foi gasto com ela continua no Financeiro, como gasto geral. O que foi usado volta para o estoque.' : ''}`, 'Apagar')) return;
  const { volta: v } = C.desfazerBaixa(e, C.GRUPOS);
  await gravar(apagar('encomendas', e.id), some.map((m) => apagar('movimentos', m.id)), fica.map((m) => mudar('movimentos', m.id, { encomendaId: '', variavel: false })), S.lotes.filter((l) => l.encomendaId === e.id && !(l.id in v)).map((l) => mudar('lotes', l.id, { encomendaId: '' })), Object.entries(v).filter(([l]) => S.lotes.some((x) => x.id === l)).map(([l, q]) => mudar('lotes', l, { resta: somar(q), encomendaId: '' })));
  aviso('Encomenda apagada'); location.hash = '#/';
}

/* ================= Formulário ================= */
export function snap(i, data) {
  const s = S.sab[i.saborId]; if (!s) return i; const c = S.cat[s.categoriaId];
  return Object.assign(i, { nome: s.nome, categoriaId: s.categoriaId || '', categoriaNome: c?.nome || '', adicional: !!c?.adicional, pesoG: num(s.pesoG), precoUnit: C.vigente(c?.precos, data) ?? 0, custoUnit: r2(C.custoSabor(s, S.prod, data) || 0) });
}
// Personalização guarda na encomenda o preço do dia do pedido.
const snapPers = (p, data) => { const x = S.pers[p.persId]; return x ? Object.assign(p, { nome: x.nome, cada: num(x.cada) || 1, valor: C.vigente(x.precos, data) ?? 0 }) : p; };
// Grade visual de sabores, por categoria. Toca e já entra; pode escolher vários.
export function escolherSabores({ marcados = [], adicionais = true, aoEscolher }) {
  const sel = new Set(marcados); let q = '';
  const grade = () => catsOrdenadas().filter((c) => adicionais || !c.adicional).map((c) => { const l = S.sabores.filter((s) => s.categoriaId === c.id && (!q || normal(s.nome).includes(normal(q)))).sort(porNome); if (!l.length) return ''; const p = C.vigente(c.precos); return `<h4 class="sec-sab">${esc(c.nome)}<span>${p === null ? '' : brl(p)}</span></h4><div class="sab-grade">${l.map((s) => `<button type="button" class="sab-op" data-m="sab" data-id="${esc(s.id)}" aria-pressed="${sel.has(s.id)}">${doce(s.nome)}<span>${esc(s.nome)}</span></button>`).join('')}</div>`; }).join('') || '<p class="suave">Nenhum sabor com esse nome.</p>';
  const m = abrirModal({ titulo: 'Sabores', corpo: `<input class="busca" type="search" placeholder="Buscar sabor" aria-label="Buscar sabor" autocomplete="off"><div id="es-g">${grade()}</div>`, pe: '<div class="resumo" id="es-r"></div><button type="button" class="btn prim" data-m="ok">Pronto</button>' });
  const res = () => { $('#es-r', m).textContent = sel.size ? plural(sel.size, 'sabor', 'sabores') : 'Toque nos sabores'; }; res();
  m.addEventListener('input', (ev) => { q = ev.target.value; $('#es-g', m).innerHTML = grade(); });
  m.addEventListener('click', (ev) => { const b = ev.target.closest('[data-m]'); if (!b) return; if (b.dataset.m === 'sab') { const id = b.dataset.id; if (sel.has(id)) sel.delete(id); else sel.add(id); b.setAttribute('aria-pressed', sel.has(id)); res(); } if (b.dataset.m === 'ok') { m.fechar(); aoEscolher([...sel]); } });
}
// Reparte os doces da caixinha por igual entre os sabores.
const repartir = (cx) => { const n = cx.sabores.length; if (!n) return; const b = Math.floor(cx.un / n); let r = cx.un - b * n; cx.sabores.forEach((s) => { s.qtd = b + (r-- > 0 ? 1 : 0); }); };

export function fEncomenda(base = {}) {
  const ed = !!base.id;
  const F = JSON.parse(JSON.stringify({ clienteId: '', titulo: '', dataRecebida: hoje(), dataEntrega: '', horaEntrega: '', cores: [], itens: [], caixas: [], pers: [], extras: [], desconto: '', obs: '', entregue: false, ...base }));
  F.extras = F.extras.map((x) => ({ ...x, custo: x.produtoId ? 0 : decFixo(x.custo), cobrado: num(x.cobrado) ? decFixo(x.cobrado) : '' })); F.desconto = num(F.desconto) ? decFixo(F.desconto) : '';
  F.caixas = F.caixas.map((x) => ({ ...x, precoCaixa: decFixo(x.precoCaixa) })); F.pers = F.pers.map((p) => ({ ...p, qtd: num(p.qtd) || '' }));
  const novo = { nome: '', telefone: '' }; let coresAbertas = false;
  const limpa = () => ({
    itens: F.itens.filter((i) => num(i.qtd) > 0).map((i) => ({ saborId: i.saborId || '', nome: i.nome || '', categoriaId: i.categoriaId || '', categoriaNome: i.categoriaNome || '', adicional: !!i.adicional, qtd: num(i.qtd), precoUnit: num(i.precoUnit), custoUnit: num(i.custoUnit), pesoG: num(i.pesoG) })),
    caixas: F.caixas.filter((c) => num(c.qtd) > 0).map((c) => ({ caixinhaId: c.caixinhaId || '', un: num(c.un), qtd: num(c.qtd), modo: c.modo === 'soma' ? 'soma' : 'fechado', precoCaixa: r2(num(c.precoCaixa)), produtoId: c.produtoId || '', sabores: (c.sabores || []).filter((s) => num(s.qtd) > 0).map((s) => ({ saborId: s.saborId || '', nome: s.nome || '', categoriaId: s.categoriaId || '', qtd: num(s.qtd), precoUnit: num(s.precoUnit), custoUnit: num(s.custoUnit), pesoG: num(s.pesoG) })) })),
    pers: F.pers.map((p) => ({ persId: p.persId || '', nome: p.nome || '', cada: num(p.cada) || 1, valor: r2(num(p.valor)), qtd: num(p.qtd) })),
    extras: F.extras.filter((x) => x.produtoId ? num(x.qtd) > 0 : (String(x.desc).trim() || num(x.custo) || num(x.cobrado))).map((x) => ({ desc: String(x.desc || '').trim(), produtoId: x.produtoId || '', qtd: x.produtoId ? num(x.qtd) : 0, custo: x.produtoId ? 0 : r2(num(x.custo)), cobrado: r2(num(x.cobrado)), pago: x.pago || '' })),
    desconto: r2(num(F.desconto)),
  });
  const totalDoces = () => C.contas({ id: '__q', itens: F.itens, caixas: F.caixas }, { ...ctx(), plano: null, movs: [] }).qtd;
  const txtPers = (p, tot) => { const k = C.contaPers(p, tot); return `${brl(k.valor)}${num(p.qtd) > tot && tot ? ` · <span class="vermelho-t">a encomenda tem ${tot}</span>` : ''}`; };
  const persLinhas = () => { const tot = totalDoces(); F.pers.forEach((p, n) => { const a = $(`#fz-${n}`, m), q = $(`#zq-${n}`, m); if (a) a.innerHTML = txtPers(p, tot); if (q) q.placeholder = tot ? `todos (${tot})` : 'todos'; }); };
  const corpo = () => {
    const clis = [...S.clientes].sort(porNome); const forma = formaCor(F.cores);
    return `<div class="grupo">
        ${campo('f-cli', 'Cliente', `<select id="f-cli" data-f="clienteId"><option value="">Escolha…</option><option value="__novo" ${F.clienteId === '__novo' ? 'selected' : ''}>+ Cadastrar cliente novo</option>${clis.map((c) => `<option value="${esc(c.id)}" ${c.id === F.clienteId ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select>`)}
        ${F.clienteId === '__novo' ? `<div class="lado">${campo('f-nn', 'Nome', `<input id="f-nn" data-nc="nome" value="${esc(novo.nome)}" autocomplete="off" maxlength="80">`)}${campo('f-nt', 'WhatsApp', `<input id="f-nt" data-nc="telefone" inputmode="tel" value="${esc(novo.telefone)}" autocomplete="off" maxlength="30">`)}</div>` : ''}
        ${campo('f-tit', 'Nome da encomenda', `<input id="f-tit" data-f="titulo" value="${esc(F.titulo)}" placeholder="Ex.: Aniversário da Lívia (opcional)" autocomplete="off" maxlength="80">`)}
        <div class="lado-3">${campo('f-ent', 'Entrega', `<input id="f-ent" type="date" data-f="dataEntrega" value="${esc(F.dataEntrega)}">`)}${campo('f-hora', 'Hora', `<input id="f-hora" type="time" data-f="horaEntrega" value="${esc(F.horaEntrega)}">`)}</div>
      </div>
      <div class="grupo"><div class="g-topo"><b>O que vai</b><span id="f-qt" class="suave"></span></div>
        <div class="dois-tiles"><button type="button" class="tile" data-m="doces"><span class="pilha g">${doce('Tradicional')}${doce('Ninho')}${doce('Morango')}</span><b>Doces</b><small>avulsos, por quantidade</small></button>
          <button type="button" class="tile" data-m="caixinha"><img src="${caixaSrc(4, ['Tradicional', 'Ninho', 'Morango', 'Beijinho'])}" alt=""><b>Caixinhas</b><small>de 2, 4, 6…</small></button></div>
        ${F.itens.map((i, n) => `<div class="f-doce">${doce(i.nome, '', forma)}<span class="fd-n"><strong>${esc(i.nome)}</strong><small id="fd-${n}">${brl(num(i.qtd) * num(i.precoUnit))}</small></span><input id="fq-${n}" data-item="${n}" type="text" inputmode="numeric" value="${esc(i.qtd)}" placeholder="Qtd" aria-label="Quantidade de ${esc(i.nome)}" autocomplete="off" maxlength="5"><button type="button" class="x-btn" data-m="item-del" data-i="${n}" aria-label="Tirar ${esc(i.nome)}">${I.x}</button>
          ${num(i.qtd) ? '' : `<span class="chips qts">${(i.adicional ? [1, 2, 3, 4] : [25, 50, 100, 200]).map((q) => `<button type="button" class="chip sem-cor" data-m="qtd" data-i="${n}" data-v="${q}">${q}</button>`).join('')}</span>`}</div>`).join('')}
        ${F.caixas.map((x, n) => { const usados = (x.sabores || []).reduce((a, s) => a + num(s.qtd), 0); return `<div class="f-caixa"><img src="${caixaSrc(num(x.un), nomesCaixa(x), forma)}" alt=""><div class="fc-n"><strong>Caixinha de ${num(x.un)}</strong><small id="fc-${n}">${brl(num(x.qtd) * C.valorCaixa({ ...x, precoCaixa: num(x.precoCaixa) }))}</small></div><button type="button" class="x-btn" data-m="cx-del" data-i="${n}" aria-label="Tirar caixinha">${I.x}</button>
          <div class="fc-corpo"><div class="lado">${campo(`cq-${n}`, 'Quantas caixinhas', `<input id="cq-${n}" data-cx="${n}" data-k="qtd" inputmode="numeric" value="${esc(x.qtd)}" autocomplete="off" maxlength="5">`)}${campo(`cp-${n}`, x.modo === 'soma' ? 'Preço da caixa vazia' : 'Preço de cada', inpR$(`cp-${n}`, x.precoCaixa, `data-cx="${n}" data-k="precoCaixa"`))}</div>
          ${(x.sabores || []).map((s, k) => `<div class="fc-sab">${doce(s.nome)}<span>${esc(s.nome)}</span>${passo('cs', `${n}.${k}`, num(s.qtd), s.nome)}</div>`).join('')}
          <div class="fc-pe"><button type="button" class="btn peq" data-m="cx-sab" data-i="${n}">${I.mais} Sabores</button><small class="${usados === num(x.un) || !usados ? 'suave' : 'vermelho-t'}">${usados} de ${num(x.un)} em cada caixinha</small></div></div></div>`; }).join('')}
      </div>
      <div class="grupo"><div class="g-topo"><b>Personalização</b></div>
        <div class="chips pers">${persOrdenadas().filter((p) => p.ativo !== false && !F.pers.some((x) => x.persId === p.id)).map((p) => `<button type="button" class="chip" data-m="pers" data-id="${esc(p.id)}">${doce(p.nome)}${esc(p.nome)}</button>`).join('')}<button type="button" class="chip" data-m="pers-nova">${I.mais} Nova</button></div>
        ${F.pers.map((p, n) => `<div class="f-doce">${doce(p.nome)}<span class="fd-n"><strong>${esc(p.nome)}</strong><small id="fz-${n}" class="v"></small><small>${brl(p.valor)} a cada ${num(p.cada)}</small></span><label class="em-q">Quantos doces<input id="zq-${n}" data-pers="${n}" type="text" inputmode="numeric" value="${esc(p.qtd)}" autocomplete="off" maxlength="5"></label><button type="button" class="x-btn" data-m="pers-del" data-i="${n}" aria-label="Tirar ${esc(p.nome)}">${I.x}</button></div>`).join('')}</div>
      <div class="grupo"><div class="g-topo"><b>Outros gastos</b></div>
        ${F.extras.map((x, n) => `<div class="f-extra">${prodSvg(S.prod[x.produtoId]?.icone || iconePeloNome(x.desc, 'encomenda'))}
          ${x.produtoId ? `<strong>${esc(x.desc)}<small>${precoUnTxt(x.produtoId)}</small></strong><label>Quantos<input data-ex="${n}" data-k="qtd" id="xq-${n}" inputmode="numeric" value="${esc(x.qtd)}" autocomplete="off" maxlength="6"></label>` : `<label class="fx-nome">Nome<input data-ex="${n}" data-k="desc" id="xd-${n}" value="${esc(x.desc)}" autocomplete="off" maxlength="80"></label><label>Custo<input data-ex="${n}" data-k="custo" id="xc-${n}" inputmode="decimal" value="${esc(x.custo)}" placeholder="0,00" autocomplete="off" ${x.pago ? 'readonly title="Já foi pago no Financeiro"' : ''}></label>`}
          <label>Cobrar<input data-ex="${n}" data-k="cobrado" id="xv-${n}" inputmode="decimal" value="${esc(x.cobrado)}" placeholder="0,00" autocomplete="off"></label><button type="button" class="x-btn" data-m="ex-del" data-i="${n}" aria-label="Tirar">${I.x}</button></div>`).join('')}
        <div class="linha-btns"><button type="button" class="btn peq" data-m="ex-item">${I.mais} Do supermercado</button><button type="button" class="btn peq" data-m="ex-novo">${I.lapis} Digitar</button></div>
        ${F.extras.length ? '<p class="dica">“Cobrar” entra no valor da cliente. Vazio, o gasto sai do seu lucro.</p>' : ''}</div>
      <div class="grupo"><div class="g-topo"><b>Cores da forminha</b><button type="button" class="link" data-m="cores">${coresAbertas ? 'Fechar' : F.cores.length ? 'Trocar' : 'Escolher'}</button></div>
        ${coresAbertas ? `<div class="chips">${[...Object.keys(CORES), ...F.cores.filter((k) => !Object.keys(CORES).some((c) => normal(c) === normal(k)))].map((k) => `<button type="button" class="chip" data-m="cor" data-v="${esc(k)}" aria-pressed="${F.cores.some((c) => normal(c) === normal(k))}">${swatch(k)}${esc(k)}</button>`).join('')}</div><div class="add-linha"><input class="inp" id="f-cor" placeholder="Outra cor" aria-label="Outra cor" autocomplete="off" maxlength="30"><button type="button" class="btn peq" data-m="cor-add" aria-label="Adicionar cor">${I.mais}</button></div>` : F.cores.length ? `<div class="chips-cor">${F.cores.map((k) => `<span>${swatch(k)}${esc(k)}</span>`).join('')}</div>` : ''}</div>
      <div class="grupo">${campo('f-obs', 'Observações', `<textarea id="f-obs" data-f="obs" placeholder="Tema, endereço de entrega…" maxlength="1500">${esc(F.obs)}</textarea>`)}
        <div class="lado">${campo('f-desc', 'Desconto', inpR$('f-desc', F.desconto, 'data-f="desconto"'))}${campo('f-rec', 'Pedido feito em', `<input id="f-rec" type="date" data-f="dataRecebida" value="${esc(F.dataRecebida)}">`)}</div>
        ${ed ? '' : `<label class="check-linha"><input type="checkbox" data-f="entregue" ${F.entregue ? 'checked' : ''}> Já foi entregue e paga</label>`}</div>`;
  };
  const m = abrirModal({ titulo: ed ? 'Editar encomenda' : 'Nova encomenda', classe: 'form-enc', corpo: corpo(), pe: '<div class="resumo" id="f-res"></div><button type="button" class="btn prim" data-m="salvar">Salvar</button>' });
  const resumo = () => {
    const d = { ...F, ...limpa(), id: base.id || '__nova', entregue: false, dataEntrega: F.dataEntrega || '9999-12-31' };
    // Conta como ficaria com o estoque de hoje, sem gravar nada.
    const x = { ...ctx(), encomendas: [...S.encomendas.filter((y) => y.id !== base.id), d] }; x.plano = C.planejar(x);
    const c = C.contas({ ...d, baixa: null }, x);
    $('#f-res', m).innerHTML = `<b>${brl(c.venda)}</b>${plural(c.qtd, 'doce', 'doces')}${c.incompleto || !c.qtd ? '' : ` · <span class="${c.lucro < 0 ? 'vermelho-t' : 'verde-t'}">lucro ${brl(c.lucro)}</span>`}`;
    persLinhas();
    const t = $('#f-qt', m); if (t) t.textContent = c.qtd ? `${c.qtd} doces${c.peso ? ` · ${fPeso(c.peso)}` : ''}` : '';
  };
  const de = () => { const el = $('.modal-corpo', m), y = el.scrollTop; el.innerHTML = corpo(); el.scrollTop = y; resumo(); };
  resumo();
  m.addEventListener('input', (ev) => {
    const el = ev.target, d = el.dataset; m.mexeu = true;
    if (d.f && el.type !== 'checkbox' && el.tagName !== 'SELECT') F[d.f] = el.value;
    if (d.nc) novo[d.nc] = el.value;
    if (d.item) { const i = F.itens[+d.item]; i.qtd = el.value.replace(/\D/g, ''); $(`#fd-${d.item}`, m).textContent = brl(num(i.qtd) * num(i.precoUnit)); }
    if (d.cx) { const x = F.caixas[+d.cx]; x[d.k] = d.k === 'qtd' ? el.value.replace(/\D/g, '') : el.value; $(`#fc-${d.cx}`, m).textContent = brl(num(x.qtd) * C.valorCaixa({ ...x, precoCaixa: num(x.precoCaixa) })); }
    if (d.pers) F.pers[+d.pers].qtd = el.value = el.value.replace(/\D/g, '');
    if (d.ex) F.extras[+d.ex][d.k] = el.value;
    resumo();
  });
  m.addEventListener('change', (ev) => {
    const el = ev.target, d = el.dataset;
    if (d.f === 'entregue') F.entregue = el.checked;
    else if (d.f === 'clienteId') { F.clienteId = el.value; de(); if (el.value === '__novo') $('#f-nn', m).focus(); }
    else if (d.f === 'dataRecebida') { F.dataRecebida = dataOk(el.value) ? el.value : hoje(); F.itens.forEach((i) => snap(i, F.dataRecebida)); F.caixas.forEach((x) => x.sabores.forEach((s) => snap(s, F.dataRecebida))); F.pers.forEach((p) => snapPers(p, F.dataRecebida)); de(); aviso('Preços do dia do pedido'); }
  });
  m.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.tagName === 'INPUT') { ev.preventDefault(); if (ev.target.id === 'f-cor') $('[data-m="cor-add"]', m).click(); else ev.target.blur(); } });
  m.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b || b.dataset.m === 'fechar') return; const a = b.dataset.m, n = +b.dataset.i; if (a !== 'salvar') m.mexeu = true;
    if (a === 'doces') return escolherSabores({ marcados: F.itens.map((i) => i.saborId), aoEscolher: (ids) => { F.itens = F.itens.filter((i) => ids.includes(i.saborId) || !S.sab[i.saborId]); ids.filter((id) => S.sab[id] && !F.itens.some((i) => i.saborId === id)).forEach((id) => F.itens.push(snap({ saborId: id, qtd: '' }, F.dataRecebida))); de(); const v = $$('[data-item]', m).find((x) => !x.value); v?.focus(); } });
    if (a === 'qtd') { F.itens[n].qtd = b.dataset.v; de(); }
    if (a === 'item-del') { F.itens.splice(n, 1); de(); }
    if (a === 'caixinha') return escolherCaixinha((cx) => { F.caixas.push({ caixinhaId: cx.id, un: num(cx.un), qtd: 1, modo: cx.modo, precoCaixa: decFixo(C.vigente(cx.precos, F.dataRecebida) ?? 0), produtoId: cx.produtoId || '', sabores: [] }); de(); saboresDaCaixa(F.caixas.length - 1); });
    if (a === 'cx-del') { F.caixas.splice(n, 1); de(); }
    if (a === 'cx-sab') saboresDaCaixa(n);
    if (a === 'cs-mais' || a === 'cs-menos') { const [i, k] = b.dataset.i.split('.').map(Number); const x = F.caixas[i], s = x.sabores[k]; const tot = x.sabores.reduce((t, y) => t + num(y.qtd), 0); if (a === 'cs-mais') { if (tot >= num(x.un)) return aviso(`Já tem ${x.un} doces nesta caixinha`); s.qtd = num(s.qtd) + 1; } else { s.qtd = num(s.qtd) - 1; if (s.qtd <= 0) x.sabores.splice(k, 1); } de(); }
    if (a === 'pers' && S.pers[b.dataset.id]) { F.pers.push(snapPers({ persId: b.dataset.id, qtd: '' }, F.dataRecebida)); de(); }
    if (a === 'pers-nova') return fPers({}, (x) => { S.pers[x.id] = S.pers[x.id] || x; F.pers.push(snapPers({ persId: x.id, qtd: '' }, F.dataRecebida)); de(); });
    if (a === 'pers-del') { F.pers.splice(n, 1); de(); }
    if (a === 'ex-item') return escolherItem({ grupo: 'encomenda', titulo: 'Itens para encomenda', aoEscolher: (id) => { const p = S.prod[id]; if (!p) return; F.extras.push({ desc: p.nome, produtoId: id, qtd: '1', custo: 0, cobrado: '' }); de(); $(`#xq-${F.extras.length - 1}`, m)?.select(); } });
    if (a === 'ex-novo') { F.extras.push({ desc: '', produtoId: '', qtd: 0, custo: '', cobrado: '' }); de(); $(`#xd-${F.extras.length - 1}`, m)?.focus(); }
    if (a === 'ex-del') { F.extras.splice(n, 1); de(); }
    if (a === 'cores') { coresAbertas = !coresAbertas; de(); }
    if (a === 'cor') { const j = F.cores.findIndex((c) => normal(c) === normal(b.dataset.v)); if (j >= 0) F.cores.splice(j, 1); else F.cores.push(b.dataset.v); de(); }
    if (a === 'cor-add') { const v = $('#f-cor', m).value.trim(); if (v && !F.cores.some((c) => normal(c) === normal(v))) F.cores.push(v); de(); }
    if (a === 'salvar') salvar(b);
  });
  const saboresDaCaixa = (n) => { const x = F.caixas[n]; escolherSabores({ adicionais: false, marcados: x.sabores.map((s) => s.saborId), aoEscolher: (ids) => { if (ids.length > num(x.un)) { ids = ids.slice(0, num(x.un)); aviso(`Cabem só ${x.un} sabores`); } const antes = x.sabores.map((s) => s.saborId).join(); x.sabores = ids.filter((id) => S.sab[id]).map((id) => x.sabores.find((s) => s.saborId === id) || snap({ saborId: id, qtd: 0 }, F.dataRecebida)); if (x.sabores.map((s) => s.saborId).join() !== antes) repartir(x); de(); } }); };
  const salvar = async (b) => {
    const foco = (id, t) => { aviso(t); $(id, m)?.focus(); };
    if (F.clienteId === '__novo' && !novo.nome.trim()) return foco('#f-nn', 'Falta o nome da cliente');
    if (!F.clienteId && !F.titulo.trim()) return foco('#f-cli', 'Escolha a cliente ou dê um nome');
    if (!dataOk(F.dataEntrega)) return foco('#f-ent', 'Falta o dia da entrega');
    const semQ = F.itens.findIndex((i) => !num(i.qtd)); if (semQ >= 0) return foco(`#fq-${semQ}`, `Falta a quantidade de ${F.itens[semQ].nome}`);
    const cxErr = F.caixas.find((x) => x.sabores.length && x.sabores.reduce((t, s) => t + num(s.qtd), 0) !== num(x.un)); if (cxErr && !await confirmar(`A caixinha de ${num(cxErr.un)} não está com ${num(cxErr.un)} doces.`, 'Salvar assim', { perigo: false, titulo: 'Conferir a caixinha' })) return;
    await travado(b, async () => {
      const ops = []; let clienteId = F.clienteId, clienteNome = S.cli[F.clienteId]?.nome || base.clienteNome || '';
      if (clienteId === '__novo') { const o = por('clientes', { nome: novo.nome.trim(), telefone: novo.telefone.trim(), instagram: '', endereco: '', aniversario: '', obs: '' }); clienteId = o.id; clienteNome = o.d.nome; ops.push(o); }
      const d = { clienteId, clienteNome, titulo: F.titulo.trim(), dataRecebida: F.dataRecebida, dataEntrega: F.dataEntrega, horaEntrega: F.horaEntrega, cores: F.cores, obs: F.obs.trim(), ...limpa() };
      if (ed) {
        const at = achar(base.id) || base; const mudou = JSON.stringify([d.itens.map((i) => [i.saborId, i.qtd]), d.caixas.map((x) => [x.un, x.qtd, x.produtoId, x.sabores.map((s) => [s.saborId, s.qtd])]), d.extras.map((x) => [x.produtoId, x.qtd])]) !== JSON.stringify([(at.itens || []).map((i) => [i.saborId, num(i.qtd)]), (at.caixas || []).map((x) => [num(x.un), num(x.qtd), x.produtoId || '', (x.sabores || []).map((s) => [s.saborId, num(s.qtd)])]), (at.extras || []).map((x) => [x.produtoId || '', num(x.qtd)])]);
        const antiga = at.baixa?.doce?.antiga;
        if (antiga) { const l = C.linhasDoces(d, S.cat); d.baixa = { ...at.baixa, doce: { ...at.baixa.doce, semReceita: r2(l.reduce((s, y) => s + y.qtd * y.custoUnit, 0)), incompleto: !l.length || l.some((y) => !y.custoUnit) } }; }
        else if (mudou && (at.baixa?.doce || at.baixa?.encomenda)) { const r = C.refazerBaixa(at, { ...at, ...d }, ctx()); Object.assign(d, r.muda); ops.push(lotesOps(r.saldo)); }
        await gravar(ops, mudar('encomendas', base.id, d)); m.fechar(); aviso('Encomenda atualizada');
      } else {
        const id = novoId(); let doc = { ...d, entregue: false, entregueEm: '', etapas: ETAPAS.map(([tipo, nome]) => ({ tipo, nome, feito: false, em: '' })), consumo: [], baixa: {}, orcEnvios: 0 };
        if (F.entregue) { const e = { ...doc, id }; const venda = C.contas(e, { ...ctx(), plano: null }).venda; const o = opsEntrega(e, { valor: venda, data: F.dataEntrega > hoje() ? hoje() : F.dataEntrega }); doc = { ...doc, ...o.muda }; ops.push(o.ops); }
        await gravar(ops, por('encomendas', doc, id)); m.fechar(); location.hash = `#/encomenda/${id}`;
        aviso(F.entregue ? 'Venda lançada' : 'Encomenda criada'); if (!F.entregue && doc.itens.length + doc.caixas.length) setTimeout(() => achar(id) && fOrcamento(id), 350);
      }
    });
  };
}
const precoUnTxt = (pid) => { const p = S.prod[pid]; if (!p) return ''; const v = C.custoUn(p); return `${v ? `${brl(v)} cada` : 'sem preço'} · tem ${fQtd(temQtd(pid), p.un)}`; };
function escolherCaixinha(fn) {
  const l = S.caixinhas.filter((c) => c.ativo !== false).sort((a, b) => num(a.un) - num(b.un));
  if (!l.length) return aviso('Cadastre os tamanhos em Doces › Caixinhas', true);
  const m = abrirModal({ titulo: 'Caixinha de quantos?', corpo: `<div class="cx-grade">${l.map((c) => `<button type="button" class="cx-op" data-id="${esc(c.id)}"><img src="${caixaSrc(num(c.un), Array.from({ length: num(c.un) }, (_, i) => ['Tradicional', 'Ninho', 'Morango', 'Beijinho'][i % 4]))}" alt=""><b>${num(c.un)}</b><small>${brl(C.vigente(c.precos) ?? 0)}${c.modo === 'soma' ? ' + doces' : ''}</small></button>`).join('')}</div>` });
  m.addEventListener('click', (ev) => { const b = ev.target.closest('[data-id]'); if (b) { m.fechar(); fn(S.cx[b.dataset.id]); } });
}

const aberta = () => achar(location.hash.split('/')[2]);
export const acoes = {
  'nova-enc': (b) => fEncomenda({ ...(b.dataset.dia ? { dataEntrega: b.dataset.dia } : {}), ...(b.dataset.cli ? { clienteId: b.dataset.cli } : {}) }),
  'nova-venda': () => fEncomenda({ entregue: true, dataEntrega: hoje() }),
  etapa: (b) => abrirEtapa(aberta(), +b.dataset.i, true), 'etapa-abrir': (b) => abrirEtapa(aberta(), +b.dataset.i, false),
  'etapa-del': (b) => { const e = aberta(); return gravar(mudar('encomendas', e.id, { etapas: e.etapas.filter((_, i) => i !== +b.dataset.i) })); },
  orcamento: () => fOrcamento(aberta().id), receber: () => fReceber(aberta().id), 'custo-var': () => fCustoVar(aberta().id),
  'enc-editar': () => fEncomenda(aberta()), 'enc-desfazer': () => desfazerEntrega(aberta()), 'enc-apagar': () => apagarEncomenda(aberta()),
  'enc-repetir': () => { const e = aberta(); const { clienteId, titulo: t, cores, itens = [], caixas = [], pers = [], extras = [], obs } = JSON.parse(JSON.stringify(e)); fEncomenda({ clienteId: S.cli[clienteId] ? clienteId : '', titulo: t, cores, obs, itens: itens.map((i) => snap(i, hoje())), caixas: caixas.map((x) => ({ ...x, precoCaixa: C.vigente(S.cx[x.caixinhaId]?.precos) ?? num(x.precoCaixa), sabores: (x.sabores || []).map((s) => snap(s, hoje())) })), pers: pers.map((p) => snapPers(p, hoje())), extras: extras.map((x) => ({ ...x, pago: '' })) }); },
};
export async function novaEtapa(nome) { const e = aberta(); if (!e) return; const l = [...(e.etapas || [])]; const j = l.findIndex((x) => x.tipo === 'entrega'); l.splice(j < 0 ? l.length : j, 0, { tipo: '', nome, feito: false, em: '' }); await gravar(mudar('encomendas', e.id, { etapas: l })); }

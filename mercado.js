// Supermercado (lista de compras e itens), folha de compra e estoque.
import * as C from './calc.js';
import { somar, novoId } from './store.js';
import { prodSvg, ICONES_PROD, NOMES_ICONES, CORES_ITEM, corDoNome, separaIcone, iconePeloNome } from './arte.js';
import { $, esc, brl, num, r2, dec, decFixo, hoje, fNum, fCurta, fQtd, normal, plural, I, S, UI, amb, ctx, titulo, produtosDe, encsAbertas, por, mudar, apagar, gravar, aviso, abrirModal, confirmar, travado, vazio, segs, campo, inpR$, historico, relativo, dataOk } from './base.js';

const DIAS_VENCENDO = 7;
export const lotesDe = (pid) => S.lotes.filter((l) => l.produtoId === pid && num(l.resta) > C.EPS).sort((a, b) => String(a.data || '').localeCompare(String(b.data || '')));
export const temQtd = (pid) => lotesDe(pid).filter((l) => !C.vencido(l)).reduce((a, l) => a + num(l.resta), 0);
export const vencidos = () => S.lotes.filter((l) => num(l.resta) > C.EPS && C.vencido(l) && S.prod[l.produtoId]);
export const vencendo = () => { const lim = C.iso(new Date(Date.now() + DIAS_VENCENDO * 864e5)); return S.lotes.filter((l) => num(l.resta) > C.EPS && l.validade && !C.vencido(l) && l.validade <= lim && S.prod[l.produtoId]); };
const emEmb = (p, q) => { const n = q / (num(p.emb) || 1); return p.un === 'un' && num(p.emb) === 1 ? '' : `${n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} emb.`; };
const precoTxt = (p) => { const v = C.precoEmb(p); return v === null ? '<span class="falta">sem preço</span>' : brl(v); };

// Os itens de festa são muitos (uma forminha por cor), então a tela separa por tipo.
const SECOES = [['Forminhas nº 4', /forminha.*\b4\b/], ['Forminhas nº 5', /forminha.*\b5\b/], ['Outras forminhas', /forminha/], ['Fitas e laços', /fita|cetim|laco/], ['Caixas e embalagens', /caix|blister|saco|saquinho|sacola|celofane/], ['Outros', /./]];
function secoes(grupo, filtro = () => true) {
  if (!grupo) return [...secoes('doce', filtro), ...secoes('encomenda', filtro)];
  const l = produtosDe(grupo).filter(filtro);
  if (grupo !== 'encomenda') return l.length ? [['Ingredientes', l]] : [];
  const de = (p) => SECOES.findIndex(([, re]) => re.test(normal(p.nome).replace(/[º°]/g, ' ')));
  return SECOES.map(([t], i) => [t, l.filter((p) => de(p) === i)]).filter(([, x]) => x.length);
}

// Dentro de "Forminhas nº 5" basta a cor; o nome inteiro continua no cadastro.
const rotulo = (p, tit) => { const c = /^Forminhas nº/.test(tit) ? p.nome.replace(/^\s*forminhas?\s+n\S*\s*\d\s*/i, '') : ''; return esc(c ? c[0].toUpperCase() + c.slice(1) : p.nome); };

/* ================= Supermercado ================= */
const totalDe = (l) => l.itens.reduce((a, i) => a + (i.pac || i.pacotes) * num(i.preco), 0) + l.extras.reduce((a, x) => a + num(x.val ?? x.valor), 0);
const nDe = (l) => l.itens.length + l.extras.length;
// De quem é a lista na tela: 'tudo' ou o id de uma encomenda.
const escopoAtual = () => (UI.listaDe && UI.listaDe !== 'tudo' && encsAbertas().some((e) => e.id === UI.listaDe && nDe(C.listaCompras(e.id, ctx()))) ? UI.listaDe : 'tudo');
export function vMercado() {
  const itens = UI.abaMerc === 'itens', tudo = C.listaCompras('tudo', ctx());
  return `<div class="cabeca"><div><h1>Supermercado</h1></div>
      <button class="btn peq prim" data-acao="${itens ? 'novo-prod' : 'lista-add'}">${I.mais} ${itens ? 'Novo item' : 'Adicionar'}</button></div>
    ${segs('aba-merc', UI.abaMerc, [['lista', 'Lista de compras', nDe(tudo) || ''], ['itens', 'Itens e preços', S.produtos.length || '']])}
    ${itens ? vItens(tudo) : vLista()}`;
}
function vLista() {
  const esc0 = escopoAtual(), L = carrinho(esc0).ler();
  const encs = encsAbertas().filter((e) => nDe(C.listaCompras(e.id, ctx())));
  if (!nDe(L)) return vazio('Lista vazia', 'Toque em Adicionar para pôr o que precisa. O que faltar para uma encomenda entra aqui sozinho.', `<button class="btn prim" data-acao="lista-add">${I.mais} Adicionar item</button>`, 'Beijinho');
  const on = L.itens.filter((i) => i.k.on).length + L.extras.filter((x) => x.k.on).length;
  const soOn = { itens: L.itens.filter((i) => i.k.on), extras: L.extras.filter((x) => x.k.on) };
  return `${encs.length ? `<div class="chips de-quem" role="group" aria-label="Lista de">${[['tudo', 'Tudo'], ...encs.map((e) => [e.id, titulo(e)])].map(([v, t]) => `<button type="button" class="chip sem-cor" data-acao="lista-de" data-v="${esc(v)}" aria-pressed="${v === esc0}">${esc(t)}</button>`).join('')}</div>` : ''}
    <p class="dica sem">Marque a bolinha do que você pegou. No fim, toque em <b>Finalizar compra</b>.</p>
    <div id="lista-compras"><ul class="cp-lista">${L.itens.map((i) => linhaItem(i, true)).join('')}${L.extras.map(linhaExtra).join('')}</ul></div>
    <div class="barra-compra"><span class="bc-ic">${I.mercado}${on ? `<i>${on}</i>` : ''}</span><span class="bc-tx"><b>${brl(totalDe(on ? soOn : L))}</b><small>${on ? `${on} de ${nDe(L)} no carrinho` : `${plural(nDe(L), 'item', 'itens')} na lista`}</small></span><button type="button" class="btn prim" data-acao="lista-fim">${I.check} Finalizar compra</button></div>`;
}
export function gradeItens() {
  const q = normal(UI.buscaItem);
  const bloco = (g) => secoes(g, (p) => !q || normal(p.nome).includes(q)).map(([tit, l]) =>
    `<h2 class="secao">${tit} <span class="cont">${l.length}</span></h2><div class="itens-grade">${l.map((p) => { const n = num(p.naLista); return `<div class="item-card"><button class="ic-corpo" data-acao="item-abrir" data-id="${esc(p.id)}">${prodSvg(p.icone)}<strong>${rotulo(p, tit)}</strong><b>${precoTxt(p)}</b><small>${fQtd(p.emb, p.un)}</small></button>
      <button class="ic-lista${n ? ' on' : ''}" data-acao="prod-lista" data-id="${esc(p.id)}" aria-label="Pôr mais 1 na lista de compras: ${esc(p.nome)}${n ? ` (tem ${n})` : ''}">${n ? `<b>${n}</b>` : I.mais}</button></div>`; }).join('')}</div>`).join('');
  return bloco('doce') + bloco('encomenda') || '<p class="suave">Nenhum item com esse nome.</p>';
}
const vItens = (tudo) => `<input class="busca" id="busca-item" type="search" placeholder="Buscar item" value="${esc(UI.buscaItem)}" autocomplete="off" aria-label="Buscar item"><p class="dica sem">Toque no item para dizer quanto comprou. O <b>+</b> põe 1 na lista de compras.</p><div id="grade-itens">${gradeItens()}</div>
  ${nDe(tudo) ? `<div class="barra-compra"><span class="bc-ic">${I.mercado}<i>${nDe(tudo)}</i></span><span class="bc-tx"><b>Lista de compras</b><small>${plural(nDe(tudo), 'item', 'itens')} · ${brl(totalDe(tudo))}</small></span><button type="button" class="btn prim" data-acao="aba-merc" data-v="lista">Ver lista</button></div>` : ''}`;

/* ---------- Um item: quanto comprou ou quanto pôr na lista ---------- */
export function fItem(pid) {
  const p = S.prod[pid]; if (!p) return;
  const uni = p.un === 'un' && num(p.emb) === 1, naLista = num(p.naLista);
  const m = abrirModal({ titulo: p.nome, peq: true, classe: 'f-item', corpo: `<div class="preco-topo">${prodSvg(p.icone)}<span><b>${temQtd(pid) > C.EPS ? `Tem ${fQtd(temQtd(pid), p.un)}` : 'Não tem no estoque'}</b><br><small>${uni ? 'vendido por unidade' : `embalagem de ${fQtd(p.emb, p.un)}`}</small></span><button type="button" class="btn peq" data-m="editar">${I.lapis} Editar</button></div>
    <div class="campo"><label for="fi-q">${uni ? 'Quantos?' : 'Quantas embalagens?'}</label><span class="passo grande"><button type="button" data-m="menos" aria-label="Menos">${I.menos}</button><input id="fi-q" inputmode="numeric" autocomplete="off" maxlength="3" value="${naLista || 1}"><button type="button" data-m="mais" aria-label="Mais">${I.mais}</button></span></div>
    ${campo('fi-v', uni ? 'Preço de cada' : 'Preço da embalagem', inpR$('fi-v', decFixo(C.precoEmb(p))))}
    <p class="fi-conta" id="fi-c"></p>
    <details class="tem"><summary>Dia da compra e validade</summary><div class="lado">${campo('fi-d', 'Dia da compra', `<input id="fi-d" type="date" value="${hoje()}" max="${hoje()}">`)}${campo('fi-val', 'Vence em (opcional)', '<input id="fi-val" type="date">')}</div></details>
    ${naLista ? `<button type="button" class="link" data-m="sai">Tirar da lista de compras</button>` : ''}`,
  pe: `<button type="button" class="btn" data-m="lista">${naLista ? 'Mudar na lista' : 'Pôr na lista'}</button><span class="resumo"></span><button type="button" class="btn prim" data-m="comprei">${I.check} Já comprei</button>` });
  const q = () => Math.min(999, Math.floor(num($('#fi-q', m).value))), v = () => r2(num($('#fi-v', m).value));
  const conta = () => { const n = q(); $('#fi-c', m).innerHTML = n > 0 ? `${v() > 0 ? `<b>${brl(n * v())}</b>` : ''}${uni ? '' : `<small>entra ${fQtd(n * (num(p.emb) || 1), p.un)} no estoque</small>`}` : ''; };
  conta(); m.addEventListener('input', conta);
  m.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return; const a = b.dataset.m, n = q();
    if (a === 'mais' || a === 'menos') { $('#fi-q', m).value = Math.min(999, Math.max(1, n + (a === 'mais' ? 1 : -1))); conta(); }
    if (a === 'editar') { m.fechar(); fProduto(p); }
    if (a === 'sai') travado(b, async () => { await gravar(mudar('produtos', pid, { naLista: 0 })); esquecer(pid); m.fechar(); aviso('Saiu da lista'); });
    if (a === 'lista') { if (!(n > 0)) return aviso('Escreva a quantidade'); travado(b, async () => { await gravar(mudar('produtos', pid, { naLista: n })); esquecer(pid); m.fechar(); aviso(`${n}× ${p.nome} na lista de compras`); }); }
    if (a === 'comprei') travado(b, async () => {
      const valor = v(), dia = $('#fi-d', m).value, val = $('#fi-val', m).value, velho = C.precoEmb(p);
      if (!(n > 0)) return aviso('Escreva a quantidade'); if (!(valor > 0)) { aviso('Escreva o preço'); return $('#fi-v', m).focus(); }
      if (velho !== null && velho !== valor && !await confirmar(`<b>${esc(p.nome)}</b><br><span class="de-para">${brl(velho)} ${I.prox} <b>${brl(valor)}</b></span><br><small>Vale de hoje em diante. O que já passou não muda.</small>`, 'Mudar preço', { perigo: false, titulo: 'Mudar o preço?' })) return;
      const data = dataOk(dia) && dia <= hoje() ? dia : hoje(), movId = novoId(), qtd = n * (num(p.emb) || 1), tot = r2(n * valor), muda = {};
      if (velho !== valor) muda.precos = C.comPreco(p.precos, valor);
      if (naLista) muda.naLista = Math.max(0, naLista - n);
      await gravar(por('lotes', { produtoId: pid, qtd, resta: qtd, custoUn: valor / (num(p.emb) || 1), data, validade: dataOk(val) ? val : '', movId, encomendaId: '' }),
        por('movimentos', { tipo: 'saida', data, valor: tot, desc: `Compra: ${p.nome}`, categoria: 'Compras', itens: [{ produtoId: pid, nome: p.nome, grupo: p.grupo, icone: p.icone, pac: n, qtd, un: p.un, valor: tot }], encomendaId: '' }, movId),
        Object.keys(muda).length ? mudar('produtos', pid, muda) : null);
      esquecer(pid); m.fechar(); aviso(`Compra lançada: ${n}× ${p.nome}, ${brl(tot)}`);
    });
  });
  if (matchMedia('(hover: hover)').matches) setTimeout(() => $('#fi-q', m)?.select(), 60);
}

/* ---------- Mudar só o preço (sempre com confirmação) ---------- */
export function pedirPreco(p, aoMudar) {
  const m = abrirModal({ titulo: p.nome, peq: true, corpo: `<div class="preco-topo">${prodSvg(p.icone)}<span>Hoje: <b>${precoTxt(p)}</b><br><small>${fQtd(p.emb, p.un)} na embalagem</small></span></div>
    <div class="lado">${campo('pp-v', 'Preço novo', inpR$('pp-v', decFixo(C.precoEmb(p))))}${campo('pp-e', `Vem quanto (${esc(p.un)})`, `<input id="pp-e" inputmode="decimal" value="${esc(dec(p.emb))}" autocomplete="off">`)}</div>`,
  pe: '<span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Mudar preço</button>' });
  const ok = async (b) => {
    const v = r2(num($('#pp-v', m).value)), emb = num($('#pp-e', m).value);
    if (!(v > 0)) return aviso('Escreva o preço'); if (!(emb > 0)) return aviso('Escreva quanto vem na embalagem');
    const velho = C.precoEmb(p);
    if (velho === v && emb === num(p.emb)) return m.fechar();
    const msg = `<b>${esc(p.nome)}</b><br><span class="de-para">${velho === null ? 'sem preço' : brl(velho)} ${I.prox} <b>${brl(v)}</b></span>${emb !== num(p.emb) ? `<br>Embalagem: ${fQtd(p.emb, p.un)} → ${fQtd(emb, p.un)}` : ''}<br><small>Vale de hoje em diante. O que você já comprou e as encomendas já feitas não mudam.</small>`;
    if (!await confirmar(msg, 'Mudar preço', { perigo: false, titulo: 'Mudar o preço?' })) return;
    await travado(b, async () => { await gravar(mudar('produtos', p.id, { precos: C.comPreco(p.precos, v), emb })); m.fechar(); aviso('Preço atualizado'); aoMudar?.(); });
  };
  m.addEventListener('click', (ev) => { const b = ev.target.closest('[data-m="ok"]'); if (b) ok(b); });
  m.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.tagName === 'INPUT') { ev.preventDefault(); ok($('[data-m="ok"]', m)); } });
  setTimeout(() => $('#pp-v', m)?.select(), 60);
}

/* ---------- Cadastro do item ---------- */
export function fProduto(p = {}, aoSalvar) {
  const ed = !!p.id;
  const F = { nome: p.nome || '', grupo: p.grupo || 'doce', icone: p.icone || '', emb: ed ? dec(p.emb) : '', un: p.un || (p.grupo === 'encomenda' ? 'un' : 'g'), preco: decFixo(C.precoEmb(p)), minimo: num(p.minimo) ? dec(p.minimo) : '', obs: p.obs || '' };
  let iconeMao = !!p.icone;
  const icone = () => F.icone || iconePeloNome(F.nome, F.grupo);
  const paleta = () => { const i = separaIcone(icone()); return i.temCor ? `<div class="cores-ic" role="group" aria-label="Cor do desenho">${Object.entries(CORES_ITEM).map(([n, c]) => `<button type="button" data-m="cor-ic" data-v="${c}" aria-label="${n}" title="${n}" aria-pressed="${c.toLowerCase() === i.cor.toLowerCase()}" style="background:${c}"></button>`).join('')}<label title="Outra cor"><input type="color" id="p-cor" value="${esc(i.cor)}" aria-label="Outra cor">${I.mais}</label></div>` : ''; };
  const pintar = () => { $('.ic-escolha', m).innerHTML = prodSvg(icone()); $('#p-cores', m).innerHTML = paleta(); };
  const corpo = () => `
    <div class="segs largo">${[['doce', 'Ingrediente'], ['encomenda', 'Embalagem e festa']].map(([v, t]) => `<button type="button" data-m="grupo" data-v="${v}" aria-selected="${F.grupo === v}">${t}</button>`).join('')}</div>
    <p class="dica sem">${F.grupo === 'doce' ? 'Vai na receita do doce: leite condensado, granulado…' : 'Não é de comer: forminha, fita, caixa, blister…'}</p>
    <div class="com-ic"><button type="button" class="ic-escolha" data-m="ver-ics" aria-label="Trocar o desenho">${prodSvg(icone())}</button>${campo('p-nome', 'Nome', `<input id="p-nome" data-f="nome" value="${esc(F.nome)}" autocomplete="off" maxlength="60" placeholder="${F.grupo === 'doce' ? 'Ex.: Leite condensado' : 'Ex.: Laço de cetim'}">`)}</div>
    <div class="ics" id="p-ics" hidden>${ICONES_PROD.map((k) => `<button type="button" data-m="icone" data-v="${k}" aria-label="${NOMES_ICONES[k]}" aria-pressed="${separaIcone(F.icone).chave === k}">${prodSvg(k)}</button>`).join('')}</div>
    <div id="p-cores">${paleta()}</div>
    <div class="lado">${campo('p-preco', 'Preço da embalagem', inpR$('p-preco', F.preco, 'data-f="preco"'))}
      <div class="campo"><label for="p-emb">Vem quanto nela</label><span class="junto"><input id="p-emb" data-f="emb" inputmode="decimal" value="${esc(F.emb)}" placeholder="${F.un === 'un' ? '1' : '395'}" autocomplete="off"><select data-f="un" aria-label="Unidade">${[['g', 'g'], ['ml', 'ml'], ['un', 'un']].map(([v, t]) => `<option value="${v}" ${F.un === v ? 'selected' : ''}>${t}</option>`).join('')}</select></span></div></div>
    <p class="dica" id="p-un"></p>
    ${campo('p-min', `Avisar quando tiver menos de (${F.un})`, `<input id="p-min" data-f="minimo" inputmode="decimal" value="${esc(F.minimo)}" placeholder="Não avisar" autocomplete="off">`)}
    ${campo('p-obs', 'Observação', `<input id="p-obs" data-f="obs" value="${esc(F.obs)}" placeholder="Marca, onde compra…" autocomplete="off" maxlength="200">`)}
    ${historico(p.precos)}`;
  const m = abrirModal({ titulo: ed ? 'Item' : 'Novo item', peq: true, corpo: corpo(), pe: `${ed ? `<button type="button" class="btn perigo peq" data-m="apagar" aria-label="Apagar item">${I.lixo}</button>` : ''}<span class="resumo"></span><button type="button" class="btn prim" data-m="salvar">Salvar</button>` });
  const conta = () => { const v = num(F.preco), e = num(F.emb) || (F.un === 'un' ? 1 : 0); $('#p-un', m).textContent = v && e && !(F.un === 'un' && e === 1) ? (F.un === 'un' ? `Sai a ${brl(v / e)} cada` : `Sai a ${brl((v / e) * 100)} a cada 100 ${F.un}`) : ''; };
  const de = () => { $('.modal-corpo', m).innerHTML = corpo(); conta(); };
  conta();
  const trocaCor = (c) => { F.icone = `${separaIcone(icone()).chave}|${c}`; iconeMao = true; m.mexeu = true; };
  m.addEventListener('input', (ev) => {
    if (ev.target.id === 'p-cor') { trocaCor(ev.target.value); $('.ic-escolha', m).innerHTML = prodSvg(F.icone); return; }
    const k = ev.target.dataset.f; if (!k) return; F[k] = ev.target.value; m.mexeu = true;
    if (k === 'un') de(); else conta();
    if (k === 'nome' && !iconeMao) pintar();
  });
  m.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return; const a = b.dataset.m;
    if (a === 'grupo') { F.grupo = b.dataset.v; if (!ed && !F.emb) F.un = F.grupo === 'encomenda' ? 'un' : 'g'; de(); }
    if (a === 'ver-ics') $('#p-ics', m).hidden = !$('#p-ics', m).hidden;
    if (a === 'icone') { const velho = separaIcone(F.icone), novo = separaIcone(b.dataset.v), cor = velho.temCor ? velho.cor : corDoNome(F.nome); F.icone = novo.temCor && cor ? `${novo.chave}|${cor}` : novo.chave; iconeMao = true; m.mexeu = true; de(); }
    if (a === 'cor-ic') { trocaCor(b.dataset.v); pintar(); }
    if (a === 'apagar') {
      const usa = S.sabores.filter((s) => s.receita?.itens?.some((i) => i.produtoId === p.id)).map((s) => s.nome).concat(S.caixinhas.filter((c) => c.produtoId === p.id).map((c) => `caixinha de ${c.un}`));
      if (usa.length) return aviso(`Está em uso: ${usa.slice(0, 3).join(', ')}. Tire de lá antes.`, true);
      if (temQtd(p.id) > C.EPS) return aviso('Ainda tem no estoque. Zere antes de apagar.', true);
      if (await confirmar(`Apagar <b>${esc(p.nome)}</b>?`, 'Apagar')) await travado(b, async () => { await gravar(apagar('produtos', p.id)); m.fechar(); aviso('Item apagado'); });
    }
    if (a === 'salvar') {
      const nome = F.nome.trim(), emb = num(F.emb) || (F.un === 'un' ? 1 : 0);
      if (!nome) { aviso('Falta o nome'); return $('#p-nome', m).focus(); }
      if (S.produtos.some((x) => x.id !== p.id && normal(x.nome) === normal(nome))) return aviso('Já existe um item com esse nome', true);
      if (!(emb > 0)) { aviso('Falta quanto vem na embalagem'); return $('#p-emb', m).focus(); }
      const v = r2(num(F.preco)), velho = C.precoEmb(p);
      if (ed && velho !== null && v > 0 && v !== velho && !await confirmar(`<b>${esc(nome)}</b><br><span class="de-para">${brl(velho)} ${I.prox} <b>${brl(v)}</b></span><br><small>Vale de hoje em diante. O que já passou não muda.</small>`, 'Mudar preço', { perigo: false, titulo: 'Mudar o preço?' })) return;
      const d = { nome, grupo: F.grupo, icone: icone(), emb, un: F.un, minimo: num(F.minimo), obs: F.obs.trim(), precos: v > 0 ? C.comPreco(p.precos, v) : (p.precos || []) };
      await travado(b, async () => { const id = p.id || novoId(); await gravar(ed ? mudar('produtos', id, d) : por('produtos', { ...d, naLista: 0, ordem: 999 }, id)); m.fechar(); aviso('Item salvo'); aoSalvar?.(id); });
    }
  });
  if (!ed) setTimeout(() => $('#p-nome', m)?.focus(), 60);
}

/* ---------- Escolher itens do mercado numa grade ---------- */
export function escolherItem({ grupo = '', titulo: tit = 'Adicionar item', aoEscolher }) {
  let q = '';
  const grade = () => { const l = secoes(grupo, (p) => !q || normal(p.nome).includes(normal(q))); return `${l.map(([t, x]) => (l.length > 1 ? `<h3 class="secao">${t}</h3>` : '') + x.map((p) => `<button type="button" class="item-card ic-corpo" data-m="pega" data-id="${esc(p.id)}">${prodSvg(p.icone)}<strong>${l.length > 1 ? rotulo(p, t) : esc(p.nome)}</strong><b>${precoTxt(p)}</b><small>tem ${fQtd(temQtd(p.id), p.un)}</small></button>`).join('')).join('')}<button type="button" class="item-card ic-corpo novo" data-m="novo">${I.mais}<strong>Cadastrar item</strong></button>`; };
  const m = abrirModal({ titulo: tit, corpo: `<input class="busca" type="search" placeholder="Buscar" aria-label="Buscar item" autocomplete="off"><div class="itens-grade">${grade()}</div>` });
  m.addEventListener('input', (ev) => { q = ev.target.value; $('.itens-grade', m).innerHTML = grade(); });
  m.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return;
    if (b.dataset.m === 'pega') { m.fechar(); aoEscolher(b.dataset.id); }
    if (b.dataset.m === 'novo') fProduto({ grupo: grupo || 'doce', nome: q }, (id) => { m.fechar(); aoEscolher(id); });
  });
}

/* ================= Compra ================= */
// escopo: id da encomenda, 'tudo' (a lista inteira) ou 'livre' (compra solta, pelo Financeiro). O que foi marcado fica salvo no aparelho até finalizar.
const chaveCar = (escopo) => `eclipse-carrinho-${escopo}`;
function carrinho(escopo) {
  let K; try { K = JSON.parse(localStorage.getItem(chaveCar(escopo))); } catch {} if (!K || typeof K !== 'object' || !K.i || !K.x || !Array.isArray(K.mais)) K = { i: {}, x: {}, mais: [], data: hoje() };
  if (!dataOk(K.data) || K.data < C.iso(new Date(Date.now() - 3 * 864e5))) K.data = hoje();
  const guardar = () => { try { localStorage.setItem(chaveCar(escopo), JSON.stringify(K)); } catch {} };
  const ler = () => {
    const l = escopo === 'livre' ? { itens: [], extras: [] } : C.listaCompras(escopo, ctx());
    K.mais.filter((id) => S.prod[id] && !l.itens.some((i) => i.produtoId === id)).forEach((id) => l.itens.push({ produtoId: id, falta: 0, precisa: 0, pacotes: 1, preco: C.precoEmb(S.prod[id]), motivos: [], solto: true }));
    l.itens.forEach((i) => { i.k = K.i[i.produtoId] = K.i[i.produtoId] || {}; if (i.solto && i.k.on === undefined) i.k.on = true; i.soLista = i.motivos.length === 1 && i.motivos[0] === 'lista'; i.pac = (!i.soLista && i.k.pac) || i.pacotes; });
    l.extras.forEach((x) => { x.id = `${x.encomendaId}#${x.idx}`; x.k = K.x[x.id] = K.x[x.id] || {}; x.val = x.k.valor ?? x.valor; });
    return l;
  };
  const limpar = () => { try { localStorage.removeItem(chaveCar(escopo)); } catch {} };
  return { escopo, K, ler, guardar, limpar };
}
// O item mudou por fora da lista: esquece a marca e a quantidade antigas dele.
function esquecer(pid) { const c = carrinho('tudo'); if (c.K.i[pid]) { delete c.K.i[pid]; c.guardar(); amb.render(); } }
const marcadosDe = (L) => ({ itens: L.itens.filter((i) => i.k.on), extras: L.extras.filter((x) => x.k.on) });
const nomeEnc = (id) => titulo(S.encomendas.find((e) => e.id === id) || {});
function linhaItem(i, comMotivo) {
  const p = S.prod[i.produtoId];
  const mot = comMotivo ? i.motivos.map((x) => (x === 'minimo' ? 'estoque baixo' : x === 'lista' ? 'você anotou' : `para ${nomeEnc(x)}`)).join(', ') : i.solto ? 'a mais' : '';
  const sub = [mot, i.falta > C.EPS ? `falta ${fQtd(i.falta, p.un)}` : '', p.un === 'un' && num(p.emb) === 1 ? '' : `${fQtd(p.emb, p.un)} cada`, i.k.validade ? `vence ${fCurta(i.k.validade)}` : ''].filter(Boolean).join(' · ');
  return `<li class="${i.k.on ? 'on' : ''}">
    <button type="button" class="marca-btn" data-m="marca" data-i="${esc(p.id)}" aria-pressed="${!!i.k.on}" aria-label="Peguei ${esc(p.nome)}">${I.check}</button>
    <span class="ic">${prodSvg(p.icone)}</span>
    <span class="meio"><strong>${esc(p.nome)}</strong><small>${esc(sub)}</small>
      <span class="cp-ctl"><span class="passo"><button type="button" data-m="pac-menos" data-i="${esc(p.id)}" aria-label="Menos ${esc(p.nome)}">${I.menos}</button><button type="button" class="n" data-m="pac-num" data-i="${esc(p.id)}" aria-label="Escrever a quantidade de ${esc(p.nome)}">${i.pac}</button><button type="button" data-m="pac-mais" data-i="${esc(p.id)}" aria-label="Mais ${esc(p.nome)}">${I.mais}</button></span>${i.k.on ? `<button type="button" class="mini-link" data-m="validade" data-i="${esc(p.id)}">validade</button>` : ''}${i.solto || i.soLista ? `<button type="button" class="mini-link" data-m="tirar" data-i="${esc(p.id)}">tirar</button>` : ''}</span></span>
    <button type="button" class="valor-btn" data-m="preco" data-i="${esc(p.id)}" aria-label="Mudar o preço de ${esc(p.nome)}">${i.preco === null ? '<b class="falta">pôr preço</b>' : `<b>${brl(i.pac * i.preco)}</b><small>${brl(i.preco)} cada</small>`}</button></li>`;
}
const linhaExtra = (x) => `<li class="${x.k.on ? 'on' : ''}"><button type="button" class="marca-btn" data-m="marca-x" data-i="${esc(x.id)}" aria-pressed="${!!x.k.on}" aria-label="Peguei ${esc(x.desc)}">${I.check}</button><span class="ic">${prodSvg(iconePeloNome(x.desc, 'encomenda'))}</span><span class="meio"><strong>${esc(x.desc)}</strong><small>para ${esc(nomeEnc(x.encomendaId))}</small></span><button type="button" class="valor-btn" data-m="preco-x" data-i="${esc(x.id)}" aria-label="Mudar o valor de ${esc(x.desc)}"><b>${brl(x.val)}</b></button></li>`;

// Os toques numa linha são os mesmos na tela da lista e na janela da encomenda.
async function tocarLinha(b, car, L, de) {
  const { K, guardar } = car, a = b.dataset.m, id = b.dataset.i; const i = L.itens.find((y) => y.produtoId === id), x = L.extras.find((y) => y.id === id);
  const salvar = () => { guardar(); de(); };
  const quantas = async (n) => { const v = Math.min(999, Math.max(1, Math.floor(n))); if (i.soLista) { await gravar(mudar('produtos', id, { naLista: v })); de(); } else { K.i[id].pac = v; salvar(); } };
  if (i) {
    if (a === 'marca') { const liga = () => { K.i[id].on = true; if (!i.soLista) K.i[id].pac = i.pac; salvar(); }; if (i.k.on) { K.i[id].on = false; salvar(); } else if (i.preco === null) pedirPreco(S.prod[id], liga); else liga(); }
    if (a === 'pac-mais' || a === 'pac-menos') await quantas(i.pac + (a === 'pac-mais' ? 1 : -1));
    if (a === 'pac-num') pedirQtd(S.prod[id].nome, i.pac, num(S.prod[id].emb) === 1 && S.prod[id].un === 'un' ? 'un' : 'embalagens', quantas, false);
    if (a === 'preco') pedirPreco(S.prod[id], de);
    if (a === 'validade') pedirData(`Validade: ${S.prod[id].nome}`, i.k.validade || '', (d) => { K.i[id].validade = d; salvar(); });
    if (a === 'tirar') { K.mais = K.mais.filter((y) => y !== id); delete K.i[id]; guardar(); if (i.soLista) await gravar(mudar('produtos', id, { naLista: 0 })); de(); }
  }
  if (x) {
    if (a === 'marca-x') { x.k.on = !x.k.on; salvar(); }
    if (a === 'preco-x') pedirValor(x.desc, x.val, (v) => { x.k.valor = v; salvar(); });
  }
}
// Lança a compra: entra no estoque, sai do Financeiro e fecha a etapa da encomenda que ficou completa.
async function lancarCompra(car, L, { itens, extras }, data) {
  const e = S.encomendas.find((y) => y.id === car.escopo); const movId = novoId(), ops = [], linhas = [], muda = {};
  const daEnc = (id) => (muda[id] = muda[id] || {});
  itens.forEach((i) => {
    const p = S.prod[i.produtoId]; const qtd = i.pac * (num(p.emb) || 1); const valor = r2(i.pac * i.preco);
    linhas.push({ produtoId: p.id, nome: p.nome, grupo: p.grupo, icone: p.icone, pac: i.pac, qtd, un: p.un, valor });
    ops.push(por('lotes', { produtoId: p.id, qtd, resta: qtd, custoUn: i.preco / (num(p.emb) || 1), data, validade: i.k.validade || '', movId, encomendaId: e?.id || '' }));
    if (num(p.naLista)) ops.push(mudar('produtos', p.id, { naLista: 0 }));
  });
  extras.forEach((x) => { linhas.push({ nome: x.desc, grupo: 'encomenda', icone: iconePeloNome(x.desc, 'encomenda'), pac: 1, qtd: 1, un: 'un', valor: r2(x.val) }); const d = daEnc(x.encomendaId); d.extras = d.extras || JSON.parse(JSON.stringify(S.encomendas.find((y) => y.id === x.encomendaId).extras)); d.extras[x.idx].custo = r2(x.val); d.extras[x.idx].pago = movId; });
  ops.push(por('movimentos', { tipo: 'saida', data, valor: r2(linhas.reduce((s, l) => s + l.valor, 0)), desc: e ? `Compra: ${titulo(e)}` : 'Compra no mercado', categoria: 'Compras', itens: linhas, encomendaId: e?.id || '' }, movId));
  const veio = (i) => i.falta <= C.EPS || (itens.includes(i) && i.pac * num(S.prod[i.produtoId].emb) >= i.falta - 0.01);
  const completa = (id) => L.itens.every((i) => !i.motivos.includes(id) || veio(i)) && L.extras.every((x) => x.encomendaId !== id || extras.includes(x));
  const alvos = e ? [e] : encsAbertas().filter((y) => L.itens.some((i) => i.motivos.includes(y.id)) || L.extras.some((x) => x.encomendaId === y.id));
  const prontas = alvos.filter((y) => completa(y.id)); prontas.forEach((y) => { if ((y.etapas || []).some((t) => t.tipo === 'compra' && !t.feito)) daEnc(y.id).etapas = etapasCom(y, 'compra'); });
  Object.entries(muda).forEach(([id, d]) => ops.push(mudar('encomendas', id, d)));
  await gravar(ops); car.limpar();
  const falta = L.itens.length + L.extras.length - itens.length - extras.length;
  aviso(e ? (prontas.length ? 'Compra lançada e etapa concluída' : 'Compra lançada. Ainda falta comprar o resto') : falta > 0 ? `Compra lançada. ${falta === 1 ? 'Ficou 1 item' : `Ficaram ${falta} itens`} na lista` : 'Compra lançada e estoque atualizado');
}
// Botão "Finalizar compra" da lista: confere tudo numa janela e só então lança.
function finalizar(escopo) {
  const car = carrinho(escopo), L = car.ler(); let M = marcadosDe(L); const todos = !nDe(M); if (todos) M = L; if (!nDe(M)) return;
  const sem = M.itens.find((i) => i.preco === null); if (sem) { aviso(`Falta o preço: ${S.prod[sem.produtoId].nome}`); return pedirPreco(S.prod[sem.produtoId], () => setTimeout(() => finalizar(escopo), 60)); }
  const resta = nDe(L) - nDe(M);
  const m = abrirModal({ titulo: todos ? 'Comprou tudo da lista?' : 'Finalizar compra', peq: true, corpo: `${todos ? '<p class="dica sem">Você não marcou nenhum item, então vai a lista inteira. Se comprou só uma parte, volte e marque as bolinhas.</p>' : ''}
    <ul class="doces-lista">${M.itens.map((i) => { const p = S.prod[i.produtoId]; return `<li>${prodSvg(p.icone)}<span><strong>${esc(p.nome)}</strong><small>${fQtd(i.pac * (num(p.emb) || 1), p.un)}</small></span><em>${i.pac}×</em><b>${brl(i.pac * i.preco)}</b></li>`; }).join('')}${M.extras.map((x) => `<li>${prodSvg(iconePeloNome(x.desc, 'encomenda'))}<span><strong>${esc(x.desc)}</strong></span><em></em><b>${brl(x.val)}</b></li>`).join('')}</ul>
    ${campo('fc-d', 'Dia da compra', `<input id="fc-d" type="date" value="${hoje()}" max="${hoje()}">`)}
    <p class="dica">Entra no estoque e vira gasto no Financeiro.${resta ? ` ${resta === 1 ? '1 item continua' : `${resta} itens continuam`} na lista.` : ''}</p>`,
  pe: `<button type="button" class="btn" data-m="fechar">Voltar</button><div class="resumo"><b>${brl(totalDe(M))}</b>${plural(nDe(M), 'item', 'itens')}</div><button type="button" class="btn prim" data-m="ok">${I.check} Finalizar</button>` });
  m.addEventListener('click', (ev) => { const b = ev.target.closest('[data-m="ok"]'); if (b) travado(b, async () => { const d = $('#fc-d', m).value; await lancarCompra(car, L, M, dataOk(d) && d <= hoje() ? d : hoje()); m.fechar(); amb.render(); }); });
}
document.addEventListener('click', (ev) => { const b = ev.target.closest('#lista-compras [data-m]'); if (!b) return; const car = carrinho(escopoAtual()); tocarLinha(b, car, car.ler(), () => amb.render()).catch(falhaLocal); });

export function fCompra(escopo) {
  const e = S.encomendas.find((x) => x.id === escopo), car = carrinho(escopo), { K, guardar } = car;
  const m = abrirModal({ titulo: e ? 'Compra dos ingredientes' : 'Lançar compra', classe: 'compra', pe: `<div class="resumo" id="cp-tot"></div><button type="button" class="btn prim" data-m="concluir">${I.check} Finalizar compra</button>` });
  let L;
  const desenhar = () => {
    L = car.ler();
    const tem = e ? Object.entries(ctx().plano.porEnc[e.id] || {}).filter(([, a]) => a.falta <= C.EPS) : [];
    const y = $('.modal-corpo', m).scrollTop;
    $('.modal-corpo', m).innerHTML = `${e ? `<p class="sub-modal">${esc(titulo(e))} · ${relativo(e.dataEntrega).toLowerCase()}</p>` : ''}
      ${nDe(L) ? `<ul class="cp-lista">${L.itens.map((i) => linhaItem(i, false)).join('')}${L.extras.map(linhaExtra).join('')}</ul>` : `<div class="vazio liso"><strong>${e ? 'Tem tudo no estoque' : 'Escolha o que comprou'}</strong><p>${e ? (e.baixa?.doce || Object.keys(ctx().plano.porEnc[e.id] || {}).length ? 'Não precisa comprar nada para esta encomenda.' : 'Os sabores desta encomenda ainda não têm receita, então não dá para saber o que falta.') : 'Toque em Adicionar item.'}</p></div>`}
      <button type="button" class="btn peq" data-m="mais-item">${I.mais} Adicionar item</button>
      ${tem.length ? `<details class="tem"><summary>Já tem no estoque (${tem.length})</summary><ul>${tem.map(([pid, a]) => `<li>${prodSvg(S.prod[pid].icone)}<span>${esc(S.prod[pid].nome)}</span><b>${fQtd(a.precisa, S.prod[pid].un)}</b></li>`).join('')}</ul></details>` : ''}
      <div class="lado cp-data">${campo('cp-data', 'Dia da compra', `<input id="cp-data" type="date" value="${esc(K.data)}" max="${hoje()}">`)}</div>
      ${e && !(e.etapas || []).find((x) => x.tipo === 'compra')?.feito ? '<button type="button" class="link" data-m="so-marcar">Só marcar a etapa, sem lançar compra</button>' : ''}`;
    $('.modal-corpo', m).scrollTop = y;
    const M = marcadosDe(L), n = nDe(M);
    $('#cp-tot', m).innerHTML = `<b>${brl(totalDe(M))}</b>${n ? `${n} de ${nDe(L)} no carrinho` : 'Marque o que comprou'}`;
    $('[data-m="concluir"]', m).disabled = !n;
  };
  m.atualizar = desenhar; desenhar();
  m.addEventListener('change', (ev) => { if (ev.target.id === 'cp-data' && dataOk(ev.target.value)) { K.data = ev.target.value > hoje() ? hoje() : ev.target.value; guardar(); } });
  m.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return; const a = b.dataset.m;
    if (b.closest('.cp-lista')) return tocarLinha(b, car, L, desenhar).catch(falhaLocal);
    if (a === 'mais-item') escolherItem({ titulo: 'O que você comprou?', aoEscolher: (pid) => { if (!K.mais.includes(pid) && !L.itens.some((i) => i.produtoId === pid)) K.mais.push(pid); (K.i[pid] = K.i[pid] || {}).on = C.precoEmb(S.prod[pid] || {}) !== null; guardar(); desenhar(); if (S.prod[pid] && C.precoEmb(S.prod[pid]) === null) pedirPreco(S.prod[pid], () => { K.i[pid].on = true; guardar(); desenhar(); }); } });
    if (a === 'so-marcar') await travado(b, async () => { await gravar(marcarEtapa(e, 'compra')); m.fechar(); aviso('Etapa marcada'); });
    if (a === 'concluir') await travado(b, async () => {
      const M = marcadosDe(L); if (!nDe(M)) return;
      if (M.itens.some((i) => i.preco === null)) return aviso('Tem item marcado sem preço', true);
      m.atualizar = null; try { await lancarCompra(car, L, M, K.data); } catch (er) { m.atualizar = desenhar; throw er; } m.fechar();
    });
  });
}
export const etapasCom = (e, tipo, feito = true) => (e.etapas || []).map((x) => (x.tipo === tipo ? { ...x, feito, em: feito ? (x.em || hoje()) : '' } : x));
export const marcarEtapa = (e, tipo, feito = true) => mudar('encomendas', e.id, { etapas: etapasCom(e, tipo, feito) });

export function pedirValor(tit, v, fn) {
  const m = abrirModal({ titulo: tit, peq: true, corpo: campo('pv', 'Valor', inpR$('pv', decFixo(v))), pe: '<span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Pronto</button>' });
  const ok = async () => { const n = r2(num($('#pv', m).value)); if (!(n > 0)) return aviso('Escreva o valor'); if (n === r2(v)) return m.fechar(); if (!await confirmar(`<span class="de-para">${brl(v)} ${I.prox} <b>${brl(n)}</b></span>`, 'Mudar', { perigo: false, titulo: 'Mudar o valor?' })) return; m.fechar(); fn(n); };
  m.addEventListener('click', (ev) => ev.target.closest('[data-m="ok"]') && ok());
  m.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.id === 'pv') { ev.preventDefault(); ok(); } });
  setTimeout(() => $('#pv', m)?.select(), 60);
}
export function pedirData(tit, d, fn) {
  const m = abrirModal({ titulo: tit, peq: true, corpo: campo('pd', 'Vence em', `<input id="pd" type="date" value="${esc(d)}">`), pe: '<button type="button" class="btn" data-m="sem">Sem validade</button><span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Pronto</button>' });
  m.addEventListener('click', (ev) => { const b = ev.target.closest('[data-m]'); if (b?.dataset.m === 'ok') { const v = $('#pd', m).value; if (!dataOk(v)) return aviso('Escolha a data'); m.fechar(); fn(v); } if (b?.dataset.m === 'sem') { m.fechar(); fn(''); } });
}

/* ================= Estoque ================= */
export function vEstoque() {
  const vdos = vencidos(), vndo = vencendo();
  const valor = S.lotes.reduce((a, l) => a + (C.vencido(l) ? 0 : num(l.resta) * num(l.custoUn)), 0);
  const bloco = (g) => secoes(g).map(([tit, l]) => {
    const ord = [...l].sort((a, b) => (temQtd(b.id) > 0) - (temQtd(a.id) > 0));
    return `<h2 class="secao">${tit}</h2><div class="itens-grade">${ord.map((p) => { const q = temQtd(p.id); const baixo = num(p.minimo) > 0 && q < num(p.minimo); const v = vdos.some((x) => x.produtoId === p.id); return `<button class="item-card ic-corpo ${q <= C.EPS ? 'zero' : ''} ${v ? 'vencido' : baixo ? 'baixo' : ''}" data-acao="est-ver" data-id="${esc(p.id)}">${prodSvg(p.icone)}<strong>${rotulo(p, tit)}</strong><b>${q <= C.EPS ? 'não tem' : fQtd(q, p.un)}</b>${v ? '<small>tem vencido</small>' : baixo ? '<small>estoque baixo</small>' : q > C.EPS && emEmb(p, q) ? `<small>${emEmb(p, q)}</small>` : ''}</button>`; }).join('')}</div>`; }).join('');
  return `<div class="cabeca"><div><h1>Estoque</h1></div><button class="btn peq prim" data-acao="est-tenho">${I.mais} Já tenho em casa</button></div>
    <div class="stats dois"><div class="stat"><small>Valor guardado</small><b>${brl(valor)}</b></div><div class="stat ${vdos.length ? 'ruim' : ''}"><small>${vdos.length ? 'Vencidos' : `Vencem em ${DIAS_VENCENDO} dias`}</small><b>${vdos.length || vndo.length}</b></div></div>
    ${vdos.length ? `<div class="alertas" style="margin-top:12px">${vdos.map((l) => `<button class="alerta-linha ruim" data-acao="est-vencido" data-id="${esc(l.id)}">${prodSvg(S.prod[l.produtoId].icone)}<span><b>${esc(S.prod[l.produtoId].nome)}</b> venceu ${fCurta(l.validade)}</span><em>${fQtd(l.resta, S.prod[l.produtoId].un)}</em></button>`).join('')}</div>` : ''}
    ${bloco('doce')}${bloco('encomenda')}`;
}
export function fEstoque(pid) {
  const m = abrirModal({ titulo: S.prod[pid].nome, peq: true, pe: `<button type="button" class="btn" data-m="tenho">${I.mais} Já tenho</button><span class="resumo"></span><button type="button" class="btn prim" data-m="comprar">${I.mercado} Comprei</button>` });
  const desenhar = () => {
    const p = S.prod[pid]; if (!p) return m.fechar();
    const ls = lotesDe(pid), q = temQtd(pid), livre = ctx().plano.sobra[pid] || 0;
    $('.modal-corpo', m).innerHTML = `<div class="est-topo">${prodSvg(p.icone)}<div><b>${fQtd(q, p.un)}</b><small>${q - livre > C.EPS ? `${fQtd(q - livre, p.un)} já reservado para encomendas · ${fQtd(livre, p.un)} livre` : q > C.EPS ? 'tudo livre' : 'não tem no estoque'}</small></div></div>
      ${ls.length ? `<ul class="lotes">${ls.map((l) => `<li class="${C.vencido(l) ? 'vencido' : ''}"><div><b>${fQtd(l.resta, p.un)}</b><small>${brl(num(l.custoUn) * (num(p.emb) || 1))} por ${fQtd(p.emb, p.un)} · ${l.movId ? 'comprado' : 'anotado'} ${fCurta(l.data)}${l.encomendaId && S.encomendas.find((x) => x.id === l.encomendaId) ? ` para ${esc(titulo(S.encomendas.find((x) => x.id === l.encomendaId)))}` : ''}</small><small class="val">${l.validade ? `${C.vencido(l) ? 'Venceu' : 'Vence'} ${fNum(l.validade)}` : 'Sem validade'}</small></div>
        <span class="linha-btns"><button type="button" class="btn peq" data-m="val" data-i="${esc(l.id)}">Validade</button><button type="button" class="btn peq" data-m="ajustar" data-i="${esc(l.id)}">Ajustar</button><button type="button" class="btn peq perigo" data-m="venceu" data-i="${esc(l.id)}">Venceu</button></span></li>`).join('')}</ul>` : ''}`;
  };
  m.atualizar = desenhar; desenhar();
  m.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return; const l = S.lotes.find((x) => x.id === b.dataset.i); const p = S.prod[pid];
    if (b.dataset.m === 'tenho') fTenho(pid);
    if (b.dataset.m === 'comprar') { m.fechar(); fItem(pid); }
    if (b.dataset.m === 'val' && l) pedirData('Validade', l.validade || '', (d) => gravar(mudar('lotes', l.id, { validade: d })).then(() => aviso('Validade salva'), falhaLocal));
    if (b.dataset.m === 'venceu' && l) fVencido(l.id);
    if (b.dataset.m === 'ajustar' && l) pedirQtd('Quanto tem de verdade?', l.resta, p.un, async (n) => { await gravar(mudar('lotes', l.id, { resta: somar(n - num(l.resta)) })); aviso('Estoque acertado'); });
  });
}
const falhaLocal = (e) => { console.error(e); aviso('Não deu para salvar. Tente de novo.', true); };
function pedirQtd(tit, v, un, fn, zero = true) {
  const m = abrirModal({ titulo: tit, peq: true, corpo: campo('pq', `Quantidade (${un})`, `<input id="pq" inputmode="decimal" autocomplete="off" value="${esc(dec(v))}">`), pe: '<span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Salvar</button>' });
  m.addEventListener('click', (ev) => { const b = ev.target.closest('[data-m="ok"]'); if (!b) return; const t = $('#pq', m).value.trim(); const n = num(t); if (!t || n < 0 || (!zero && !n)) return aviso('Escreva a quantidade'); travado(b, async () => { await fn(n); m.fechar(); }); });
  setTimeout(() => $('#pq', m)?.select(), 60);
}
// Vencido ou estragado: sai do estoque e fica marcado como desperdício. O dinheiro já tinha saído na compra.
export function fVencido(loteId) {
  const l = S.lotes.find((x) => x.id === loteId); if (!l) return; const p = S.prod[l.produtoId];
  const m = abrirModal({ titulo: 'Venceu ou estragou', peq: true, corpo: `<div class="preco-topo">${prodSvg(p.icone)}<span><b>${esc(p.nome)}</b><br><small>tem ${fQtd(l.resta, p.un)}</small></span></div>${campo('v-q', `Quanto foi perdido (${p.un})`, `<input id="v-q" inputmode="decimal" value="${esc(dec(l.resta))}" autocomplete="off">`)}<p class="perda-valor" id="v-v"></p>`, pe: '<span class="resumo"></span><button type="button" class="btn vermelho" data-m="ok">Marcar como perdido</button>' });
  const q = () => Math.min(num($('#v-q', m).value), num(l.resta)); const conta = () => { $('#v-v', m).textContent = `Desperdício de ${brl(q() * num(l.custoUn))}`; }; conta();
  m.addEventListener('input', conta);
  m.addEventListener('click', (ev) => { const b = ev.target.closest('[data-m="ok"]'); if (!b) return; const n = q(); if (!(n > 0)) return aviso('Escreva a quantidade'); travado(b, async () => { await gravar(mudar('lotes', l.id, { resta: somar(-n) }), por('movimentos', { tipo: 'perda', data: hoje(), valor: r2(n * num(l.custoUn)), desc: `${p.nome} (${fQtd(n, p.un)})`, categoria: 'Desperdício', loteId: l.id, qtd: n, icone: p.icone, encomendaId: '' })); m.fechar(); aviso('Marcado como desperdício'); }); });
}
// O que ela já tem em casa: entra no estoque sem lançar gasto.
function fTenho(pid) {
  const p = S.prod[pid];
  const m = abrirModal({ titulo: `Já tenho: ${p.nome}`, peq: true, corpo: `<div class="lado">${campo('t-q', `Quanto tem (${p.un})`, '<input id="t-q" inputmode="decimal" autocomplete="off">')}${campo('t-v', `Pagou por ${fQtd(p.emb, p.un)}`, inpR$('t-v', decFixo(C.precoEmb(p))))}</div>${num(p.emb) > 1 ? `<div class="chips">${[0.5, 1, 2, 3].map((n) => `<button type="button" class="chip sem-cor" data-m="q" data-v="${n * num(p.emb)}">${n === 0.5 ? 'metade' : n} ${n === 0.5 ? '' : 'emb.'}</button>`).join('')}</div>` : ''}${campo('t-d', 'Validade (opcional)', '<input id="t-d" type="date">')}<p class="dica">Entra só no estoque. Não vira gasto no Financeiro.</p>`, pe: '<span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Pôr no estoque</button>' });
  m.addEventListener('click', (ev) => { const b = ev.target.closest('[data-m]'); if (!b) return; if (b.dataset.m === 'q') $('#t-q', m).value = dec(b.dataset.v); if (b.dataset.m === 'ok') { const q = num($('#t-q', m).value); if (!(q > 0)) return aviso('Escreva quanto tem'); const v = $('#t-d', m).value; travado(b, async () => { await gravar(por('lotes', { produtoId: pid, qtd: q, resta: q, custoUn: num($('#t-v', m).value) / (num(p.emb) || 1), data: hoje(), validade: dataOk(v) ? v : '', movId: '', encomendaId: '' })); m.fechar(); aviso('Estoque atualizado'); }); } });
  setTimeout(() => $('#t-q', m)?.focus(), 60);
}

export const acoes = {
  'aba-merc': (b) => { UI.abaMerc = b.dataset.v; amb.render(); },
  'novo-prod': () => fProduto(), 'prod-editar': (b) => S.prod[b.dataset.id] && fProduto(S.prod[b.dataset.id]),
  'item-abrir': (b) => fItem(b.dataset.id),
  'prod-lista': async (b) => { const p = S.prod[b.dataset.id]; if (!p) return; const n = Math.min(999, num(p.naLista) + 1); await gravar(mudar('produtos', p.id, { naLista: n })); aviso(`${n}× ${p.nome} na lista de compras`); },
  'lista-de': (b) => { UI.listaDe = b.dataset.v; amb.render(); }, 'lista-fim': () => finalizar(escopoAtual()),
  'lista-add': () => escolherItem({ titulo: 'O que você precisa?', aoEscolher: (id) => setTimeout(() => { UI.listaDe = 'tudo'; fItem(id); }, 80) }),
  comprar: (b) => fCompra(b.dataset.escopo || 'livre'),
  'est-ver': (b) => fEstoque(b.dataset.id), 'est-vencido': (b) => fVencido(b.dataset.id),
  'est-tenho': () => escolherItem({ titulo: 'O que você já tem?', aoEscolher: (id) => setTimeout(() => S.prod[id] && fTenho(id), 80) }),
};

// Clientes, doces (sabores com receita, categorias, personalização e caixinhas) e configurações.
import * as C from './calc.js';
import { MODO_NUVEM, COLECOES } from './store.js';
import { doce, caixaSrc, prodSvg } from './arte.js';
import { NAV_PADRAO } from './migrar.js';
import { $, $$, esc, brl, num, r2, dec, decFixo, hoje, fNum, fQtd, pct, iniciais, normal, plural, I, S, UI, amb, contas, catsOrdenadas, persOrdenadas, porNome, por, mudar, apagar, gravar, aviso, abrirModal, confirmar, travado, vazio, segs, campo, inpR$, historico, encCard, linkZap } from './base.js';
import { escolherItem, pedirPreco } from './mercado.js';

/* ================= Clientes ================= */
const statsCli = (id) => { const es = S.encomendas.filter((e) => e.clienteId === id).sort(C.porEntrega); const ent = es.filter((e) => e.entregue); return { es, ent, gasto: ent.reduce((a, e) => a + contas(e).venda, 0), ult: es[es.length - 1] }; };
export function listaClientes() {
  if (!S.clientes.length) return vazio('Nenhum cliente ainda', 'Dá para cadastrar aqui ou na hora da encomenda.', `<button class="btn prim" data-acao="novo-cli">${I.mais} Novo cliente</button>`);
  const q = normal(UI.buscaCli); const l = S.clientes.filter((c) => !q || normal(`${c.nome} ${c.telefone} ${c.instagram}`).includes(q)).sort(porNome);
  return l.length ? `<div class="bloco">${l.map((c) => { const s = statsCli(c.id); return `<a class="linha-item" href="#/cliente/${esc(c.id)}"><span class="ini">${esc(iniciais(c.nome))}</span><span class="meio"><strong>${esc(c.nome)}</strong><span>${esc(c.telefone || (c.instagram ? `@${String(c.instagram).replace(/^@/, '')}` : '') || 'Sem contato')}</span></span><span class="dir"><b>${brl(s.gasto)}</b>${plural(s.es.length, 'pedido', 'pedidos')}</span></a>`; }).join('')}</div>` : '<p class="suave">Ninguém com esse nome.</p>';
}
export const vClientes = () => `<div class="cabeca"><div><h1>Clientes</h1></div><button class="btn peq prim" data-acao="novo-cli">${I.mais} Novo cliente</button></div>${S.clientes.length ? `<input class="busca" id="busca-cli" type="search" placeholder="Buscar por nome, telefone ou @" aria-label="Buscar cliente" value="${esc(UI.buscaCli)}" autocomplete="off">` : ''}<div id="lista-cli">${listaClientes()}</div>`;
export function vCliente(id) {
  const c = S.cli[id]; if (!c) return `<a class="voltar" href="#/clientes">${I.voltar} Clientes</a>${vazio('Cliente não encontrado', 'Pode ter sido apagado.')}`;
  const s = statsCli(id), sab = {}; s.es.forEach((e) => C.linhasDoces(e, S.cat).forEach((i) => { sab[i.nome] = (sab[i.nome] || 0) + i.qtd; }));
  const fav = Object.entries(sab).sort((a, b) => b[1] - a[1]).slice(0, 5), wa = linkZap(c.telefone), ig = String(c.instagram || '').replace(/^@/, '').trim();
  return `<a class="voltar" href="#/clientes" data-acao="voltar" data-padrao="#/clientes">${I.voltar} Voltar</a>
    <div class="perfil"><span class="ini">${esc(iniciais(c.nome))}</span><div><h1>${esc(c.nome)}</h1><div class="suave">${s.ult ? `Último pedido: ${fNum(s.ult.dataEntrega)}` : 'Ainda sem pedidos'}</div></div></div>
    <div class="linha-btns rolagem"><button class="btn prim" data-acao="nova-enc" data-cli="${esc(id)}">${I.mais} Nova encomenda</button>${wa ? `<a class="btn" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">${I.zap} WhatsApp</a>` : ''}<button class="btn" data-acao="cli-editar" data-id="${esc(id)}">${I.lapis} Editar</button></div>
    <div class="stats"><div class="stat"><small>Pedidos</small><b>${s.es.length}</b></div><div class="stat"><small>Gastou</small><b>${brl(s.gasto)}</b></div><div class="stat"><small>Doces</small><b>${s.ent.reduce((a, e) => a + contas(e).qtd, 0).toLocaleString('pt-BR')}</b></div></div>
    ${fav.length ? `<h2 class="secao">O que mais pede</h2><div class="podio">${fav.map(([n, q]) => `<div>${doce(n)}<b>${q}</b><small>${esc(n)}</small></div>`).join('')}</div>` : ''}
    ${c.telefone || ig || c.endereco || c.aniversario || c.obs ? `<div class="card" style="margin-top:14px"><div class="dados">${c.telefone ? `<div>${I.tel}<span>${esc(c.telefone)}</span></div>` : ''}${ig ? `<div>${I.insta}<a href="https://instagram.com/${encodeURIComponent(ig)}" target="_blank" rel="noopener noreferrer">@${esc(ig)}</a></div>` : ''}${c.endereco ? `<div>${I.local}<span class="pre">${esc(c.endereco)}</span></div>` : ''}${c.aniversario ? `<div>${I.bolo}<span>${esc(c.aniversario)}</span></div>` : ''}${c.obs ? `<div>${I.nota}<span class="pre">${esc(c.obs)}</span></div>` : ''}</div></div>` : ''}
    <h2 class="secao">Histórico</h2>${s.es.length ? `<div class="lista">${[...s.es].reverse().map((e) => encCard(e, e.entregue)).join('')}</div>` : '<p class="suave">Nenhuma encomenda ainda.</p>'}
    <div class="fim"><button class="btn perigo peq" data-acao="cli-apagar" data-id="${esc(id)}">${I.lixo} Apagar cliente</button></div>`;
}
function fCliente(c = {}) {
  const ed = !!c.id; const inp = (k, rot, ex = '', max = 80) => campo(`c-${k}`, rot, `<input id="c-${k}" data-k="${k}" value="${esc(c[k])}" autocomplete="off" maxlength="${max}" ${ex}>`);
  const m = abrirModal({ titulo: ed ? 'Editar cliente' : 'Novo cliente', peq: true, corpo: `${inp('nome', 'Nome')}<div class="lado">${inp('telefone', 'WhatsApp', 'inputmode="tel"', 30)}${inp('instagram', 'Instagram', 'placeholder="@"', 40)}</div>${campo('c-endereco', 'Endereço', `<textarea id="c-endereco" data-k="endereco" class="baixa" maxlength="400">${esc(c.endereco)}</textarea>`)}${inp('aniversario', 'Aniversário', 'placeholder="dd/mm"', 20)}${campo('c-obs', 'Observações', `<textarea id="c-obs" data-k="obs" class="baixa" placeholder="Preferências, alergias…" maxlength="1000">${esc(c.obs)}</textarea>`)}`, pe: '<span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Salvar</button>' });
  m.addEventListener('input', () => { m.mexeu = true; });
  m.addEventListener('click', (ev) => { const b = ev.target.closest('[data-m="ok"]'); if (!b) return; const d = Object.fromEntries($$('[data-k]', m).map((x) => [x.dataset.k, x.value.trim()])); if (!d.nome) { aviso('Falta o nome'); return $('#c-nome', m).focus(); } travado(b, async () => { const o = ed ? mudar('clientes', c.id, d) : por('clientes', d); await gravar(o); m.fechar(); aviso('Cliente salvo'); if (!ed) location.hash = `#/cliente/${o.id}`; }); });
  if (!ed) setTimeout(() => $('#c-nome', m)?.focus(), 60);
}

/* ================= Doces ================= */
export function vSabores() {
  const a = UI.abaSab, nomes = { sabores: ['novo-sab', 'Novo sabor'], categorias: ['nova-cat', 'Nova categoria'], pers: ['nova-pers', 'Nova personalização'], caixinhas: ['nova-cx', 'Novo tamanho'] };
  return `<div class="cabeca"><div><h1>Doces</h1></div><button class="btn peq prim" data-acao="${nomes[a][0]}">${I.mais} ${nomes[a][1]}</button></div>${segs('aba-sab', a, [['sabores', 'Sabores', S.sabores.length], ['categorias', 'Categorias', ''], ['pers', 'Personalização', ''], ['caixinhas', 'Caixinhas', '']])}
    ${a === 'categorias' ? vCategorias() : a === 'pers' ? vPers() : a === 'caixinhas' ? vCaixinhas() : `${S.sabores.length > 8 ? `<input class="busca" id="busca-sab" type="search" placeholder="Buscar sabor" aria-label="Buscar sabor" value="${esc(UI.buscaSab)}" autocomplete="off">` : ''}<div id="grade-sab">${gradeSabores()}</div>`}`;
}
export function gradeSabores() {
  const q = normal(UI.buscaSab); const gs = catsOrdenadas().map((c) => [c, S.sabores.filter((s) => s.categoriaId === c.id)]); const sem = S.sabores.filter((s) => !S.cat[s.categoriaId]); if (sem.length) gs.push([{ nome: 'Sem categoria' }, sem]);
  const h = gs.map(([c, l]) => { l = l.filter((s) => !q || normal(s.nome).includes(q)).sort(porNome); if (!l.length) return ''; const p = C.vigente(c.precos);
    return `<h2 class="secao">${esc(c.nome)} <span class="cont">${p === null ? 'sem preço' : `vende a ${brl(p)}`}</span></h2><div class="sab-cards">${l.map((s) => { const cu = C.custoSabor(s, S.prod); const ok = cu > 0; return `<button class="sab-card" data-acao="sab-editar" data-id="${esc(s.id)}">${doce(s.nome)}<strong>${esc(s.nome)}</strong>${num(s.pesoG) ? `<small>${dec(s.pesoG)} g</small>` : ''}${c.adicional ? '' : ok ? `<em class="verde-t">lucro ${brl(num(p) - cu)}</em>` : '<em class="falta">sem receita</em>'}</button>`; }).join('')}</div>`; }).join('');
  return h || (S.sabores.length ? '<p class="suave">Nenhum sabor com esse nome.</p>' : vazio('Nenhum sabor ainda', 'Crie a categoria com o preço e depois os sabores.'));
}
const vCategorias = () => `<div class="bloco">${catsOrdenadas().map((c) => { const p = C.vigente(c.precos), l = S.sabores.filter((s) => s.categoriaId === c.id); return `<button class="linha-item" data-acao="cat-editar" data-id="${esc(c.id)}"><span class="pilha">${l.slice(0, 3).map((s) => doce(s.nome)).join('')}</span><span class="meio"><strong>${esc(c.nome)}</strong><span>${plural(l.length, 'sabor', 'sabores')}${c.adicional ? ' · personalização' : ''}</span></span><span class="dir"><b>${p === null ? '<span class="falta">sem preço</span>' : brl(p)}</b>cada</span></button>`; }).join('')}</div>`;
const precoPers = (p) => { const v = C.vigente(p.precos); return v === null ? '<span class="falta">sem preço</span>' : brl(v); };
function vPers() {
  const l = persOrdenadas(); if (!l.length) return vazio('Nenhuma personalização ainda', 'Carimbo, formato especial, arte sobre o doce: o que soma um valor a cada tantos doces.');
  return `<div class="bloco">${l.map((p) => `<button class="linha-item ${p.ativo === false ? 'off' : ''}" data-acao="pers-editar" data-id="${esc(p.id)}">${doce(p.nome)}<span class="meio"><strong>${esc(p.nome)}</strong><span>${p.ativo === false ? 'escondida na encomenda' : p.obs ? esc(p.obs) : ''}</span></span><span class="dir"><b>${precoPers(p)}</b>a cada ${num(p.cada)} doces</span></button>`).join('')}</div>`;
}
function vCaixinhas() {
  const l = [...S.caixinhas].sort((a, b) => num(a.un) - num(b.un)); if (!l.length) return vazio('Nenhum tamanho ainda', 'Cadastre de quantos doces é cada caixinha.');
  return `<div class="cx-grade">${l.map((c) => `<button class="cx-op ${c.ativo === false ? 'off' : ''}" data-acao="cx-editar" data-id="${esc(c.id)}"><img src="${caixaSrc(num(c.un), Array.from({ length: num(c.un) }, (_, i) => ['Tradicional', 'Ninho', 'Morango', 'Beijinho'][i % 4]))}" alt=""><b>${num(c.un)} doces</b><small>${brl(C.vigente(c.precos) ?? 0)}${c.modo === 'soma' ? ' + doces' : ''}</small></button>`).join('')}</div><p class="dica">Preço <b>fechado</b>: o mesmo valor com qualquer sabor. <b>Caixa + doces</b>: soma a caixinha com o preço de cada doce, então a de premium sai mais cara que a de tradicional.</p>`;
}
function fSabor(s = {}) {
  const ed = !!s.id, rc = s.receita || {}; let mais = false;
  const F = { nome: s.nome || '', categoriaId: s.categoriaId || '', pesoG: dec(s.pesoG), rende: rc.rende ? dec(rc.rende) : '', massaG: rc.massaG ? dec(rc.massaG) : '', itens: (rc.itens || []).map((i) => ({ produtoId: i.produtoId, qtd: dec(i.qtd) })), custo: decFixo(C.vigente(s.custos)), nomeOrc: s.nomeOrc || '', obs: s.obs || '' };
  const doc = () => ({ pesoG: F.pesoG === '' ? null : num(F.pesoG), receita: { rende: Math.floor(num(F.rende)), massaG: num(F.massaG), itens: F.itens.filter((i) => S.prod[i.produtoId] && num(i.qtd) > 0).map((i) => ({ produtoId: i.produtoId, qtd: num(i.qtd) })) } });
  const corpo = () => `<div class="sab-topo">${doce(F.nome || 'Ninho', 'g')}<div>${campo('s-nome', 'Nome', `<input id="s-nome" data-f="nome" value="${esc(F.nome)}" autocomplete="off" maxlength="60">`)}</div></div>
    <div class="lado-3">${campo('s-cat', 'Categoria', `<select id="s-cat" data-f="categoriaId"><option value="">Sem categoria</option>${catsOrdenadas().map((c) => `<option value="${esc(c.id)}" ${c.id === F.categoriaId ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select>`)}${campo('s-peso', 'Peso (g)', `<input id="s-peso" data-f="pesoG" inputmode="decimal" value="${esc(F.pesoG)}" placeholder="15" autocomplete="off">`)}</div>
    ${S.cat[F.categoriaId]?.adicional ? '' : `<div class="grupo"><div class="g-topo"><b>Receita</b></div>
      ${F.itens.map((i, n) => { const p = S.prod[i.produtoId]; return `<div class="rec-linha">${prodSvg(p?.icone)}<span>${esc(p?.nome || 'Item apagado')}<small id="rc-${n}">${p ? custoLinha(i, p) : ''}</small></span><label class="junto"><input data-r="${n}" id="rq-${n}" inputmode="decimal" value="${esc(i.qtd)}" aria-label="Quantidade de ${esc(p?.nome)}" autocomplete="off" maxlength="8"><i>${esc(p?.un || '')}</i></label><button type="button" class="x-btn" data-m="r-del" data-i="${n}" aria-label="Tirar">${I.x}</button></div>${p && num(p.emb) > 1 && !num(i.qtd) ? `<div class="chips qts">${[0.5, 1, 2].map((k) => `<button type="button" class="chip sem-cor" data-m="r-q" data-i="${n}" data-v="${k * num(p.emb)}">${k === 0.5 ? 'metade da' : k} emb.</button>`).join('')}</div>` : ''}`; }).join('') || '<p class="dica sem">Ponha o que vai numa receita inteira. O app calcula o custo de cada doce e o que precisa comprar.</p>'}
      <button type="button" class="btn peq" data-m="r-add">${I.mais} Ingrediente</button>
      <div class="lado rende">${campo('s-massa', 'Peso da massa pronta (g)', `<input id="s-massa" data-f="massaG" inputmode="decimal" value="${esc(F.massaG)}" placeholder="opcional" autocomplete="off">`)}${campo('s-rende', 'Rende quantos doces', `<input id="s-rende" data-f="rende" inputmode="numeric" value="${esc(F.rende)}" placeholder="Ex.: 25" autocomplete="off" ${num(F.massaG) && num(F.pesoG) ? 'readonly' : ''}>`)}</div>
      <div class="rec-res" id="s-res"></div></div>`}
    <button type="button" class="link" data-m="mais">${mais ? 'Menos opções' : 'Mais opções'}</button>
    ${mais ? `<div class="grupo">${campo('s-custo', 'Custo de cada, se não tiver receita', inpR$('s-custo', F.custo, 'data-f="custo"'))}${campo('s-orc', 'Nome no orçamento', `<input id="s-orc" data-f="nomeOrc" value="${esc(F.nomeOrc)}" placeholder="${esc(C.nomeOrcamento(F.nome || 'Ninho'))}" autocomplete="off" maxlength="80">`)}${campo('s-obs', 'Observações', `<textarea id="s-obs" data-f="obs" class="baixa" maxlength="2000">${esc(F.obs)}</textarea>`)}</div>` : ''}`;
  const m = abrirModal({ titulo: ed ? 'Sabor' : 'Novo sabor', corpo: '', pe: `${ed ? `<button type="button" class="btn perigo peq" data-m="apagar" aria-label="Apagar sabor">${I.lixo}</button>` : ''}<span class="resumo"></span><button type="button" class="btn prim" data-m="salvar">Salvar</button>` });
  const conta = () => {
    const d = { ...s, ...doc() }, r = C.rendimento(d), el = $('#s-res', m); if (num(F.massaG) && num(F.pesoG) && $('#s-rende', m)) { $('#s-rende', m).value = r; $('#s-rende', m).readOnly = true; } else if ($('#s-rende', m)) $('#s-rende', m).readOnly = false;
    if (!el) return; if (!C.temReceita(d)) { el.innerHTML = ''; return; }
    const cu = C.custoSabor(d, S.prod), p = C.vigente(S.cat[F.categoriaId]?.precos), sem = d.receita.itens.filter((i) => C.precoEmb(S.prod[i.produtoId]) === null).length;
    el.innerHTML = `<div><small>Receita</small><b>${brl(cu * r)}</b></div><div><small>Cada doce</small><b>${brl(cu)}</b></div><div class="pos"><small>Lucro por doce</small><b>${p === null ? '—' : brl(p - cu)}</b></div>${sem ? `<p class="falta">${plural(sem, 'ingrediente sem preço', 'ingredientes sem preço')}: o custo está menor que o real.</p>` : ''}`;
  };
  const de = () => { const el = $('.modal-corpo', m), y = el.scrollTop; el.innerHTML = corpo(); el.scrollTop = y; conta(); }; de(); m.atualizar = () => { if (!m.contains(document.activeElement) || document.activeElement.tagName !== 'INPUT') de(); };
  m.addEventListener('input', (ev) => { const d = ev.target.dataset; m.mexeu = true; if (d.f) F[d.f] = ev.target.value; if (d.r) { const i = F.itens[+d.r]; i.qtd = ev.target.value; const p = S.prod[i.produtoId]; if (p) $(`#rc-${d.r}`, m).innerHTML = custoLinha(i, p); } if (d.f === 'categoriaId') de(); else conta(); });
  m.addEventListener('change', (ev) => { if (ev.target.dataset.f === 'nome') { const g = $('.sab-topo .doce', m); g.outerHTML = doce(F.nome || 'Ninho', 'g'); } });
  m.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return; const a = b.dataset.m;
    if (a === 'mais') { mais = !mais; de(); }
    if (a === 'r-add') return escolherItem({ grupo: 'doce', titulo: 'Ingrediente', aoEscolher: (id) => { if (!S.prod[id]) return; let n = F.itens.findIndex((i) => i.produtoId === id); if (n < 0) { F.itens.push({ produtoId: id, qtd: '' }); n = F.itens.length - 1; } m.mexeu = true; de(); $(`#rq-${n}`, m)?.focus(); } });
    if (a === 'r-del') { F.itens.splice(+b.dataset.i, 1); m.mexeu = true; de(); }
    if (a === 'r-q') { F.itens[+b.dataset.i].qtd = dec(b.dataset.v); m.mexeu = true; de(); }
    if (a === 'apagar' && await confirmar(`Apagar <b>${esc(s.nome)}</b>? As encomendas que já usaram continuam com o nome e o valor.`, 'Apagar')) await travado(b, async () => { await gravar(apagar('sabores', s.id)); m.fechar(); aviso('Sabor apagado'); });
    if (a === 'salvar') {
      const nome = F.nome.trim(); if (!nome) { aviso('Falta o nome'); return $('#s-nome', m).focus(); } const d = doc();
      if (d.receita.itens.length && !C.rendimento({ ...d })) { aviso('Falta quantos doces a receita rende'); return $('#s-rende', m)?.focus(); }
      await travado(b, async () => { const x = { ...d, nome, categoriaId: F.categoriaId, nomeOrc: F.nomeOrc.trim(), obs: F.obs.trim(), custos: num(F.custo) > 0 ? C.comPreco(s.custos, F.custo) : (s.custos || []) }; await gravar(ed ? mudar('sabores', s.id, x) : por('sabores', x)); m.fechar(); aviso('Sabor salvo'); });
    }
  });
  if (!ed) setTimeout(() => $('#s-nome', m)?.focus(), 60);
}
const custoLinha = (i, p) => (C.precoEmb(p) === null ? '<span class="falta">sem preço</span>' : num(i.qtd) ? brl(num(i.qtd) * C.custoUn(p)) : `${brl(C.precoEmb(p))} por ${fQtd(p.emb, p.un)}`);
function fCategoria(c = {}) {
  const ed = !!c.id, velho = C.vigente(c.precos);
  const m = abrirModal({ titulo: ed ? 'Categoria' : 'Nova categoria', peq: true, corpo: `${campo('k-n', 'Nome', `<input id="k-n" value="${esc(c.nome)}" autocomplete="off" maxlength="50" placeholder="Ex.: Premium">`)}${campo('k-p', 'Preço de venda de cada doce', inpR$('k-p', decFixo(velho)), ed ? 'Mudar vale de hoje em diante. As encomendas já feitas não mudam.' : '')}${c.adicional ? '<label class="check-linha"><input type="checkbox" id="k-a" checked> É personalização: não conta como doce</label>' : ''}${historico(c.precos)}`, pe: `${ed ? `<button type="button" class="btn perigo peq" data-m="apagar" aria-label="Apagar categoria">${I.lixo}</button>` : ''}<span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Salvar</button>` });
  m.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return;
    if (b.dataset.m === 'apagar') { const n = S.sabores.filter((s) => s.categoriaId === c.id).length; if (n) return aviso(`Mude antes ${plural(n, 'sabor', 'os sabores')} desta categoria`, true); if (await confirmar(`Apagar a categoria <b>${esc(c.nome)}</b>?`, 'Apagar')) await travado(b, async () => { await gravar(apagar('categorias', c.id)); m.fechar(); aviso('Categoria apagada'); }); }
    if (b.dataset.m === 'ok') { const nome = $('#k-n', m).value.trim(), t = $('#k-p', m).value; if (!nome) return aviso('Falta o nome'); await travado(b, async () => { const d = { nome, adicional: !!$('#k-a', m)?.checked, precos: t.trim() ? C.comPreco(c.precos, t) : (c.precos || []) }; await gravar(ed ? mudar('categorias', c.id, d) : por('categorias', { ...d, ordem: Math.max(0, ...S.categorias.map((x) => num(x.ordem))) + 1 })); m.fechar(); aviso('Categoria salva'); }); }
  });
}
export function fPers(p = {}, depois) {
  const ed = !!p.id;
  const G = { nome: p.nome || '', preco: decFixo(C.vigente(p.precos)), cada: String(num(p.cada) || 25), obs: p.obs || '', ativo: p.ativo !== false };
  const m = abrirModal({ titulo: ed ? 'Personalização' : 'Nova personalização', peq: true, corpo: `${campo('z-n', 'Nome', `<input id="z-n" data-f="nome" value="${esc(G.nome)}" autocomplete="off" maxlength="60" placeholder="Ex.: Carimbo">`)}
    <div class="lado">${campo('z-p', 'Soma', inpR$('z-p', G.preco, 'data-f="preco"'))}${campo('z-c', 'A cada quantos doces', `<input id="z-c" data-f="cada" inputmode="numeric" value="${esc(G.cada)}" autocomplete="off" maxlength="4">`)}</div>
    <p class="dica sem" id="z-ex"></p>${campo('z-o', 'Observações', `<input id="z-o" data-f="obs" value="${esc(G.obs)}" autocomplete="off" maxlength="200">`)}
    <label class="check-linha"><input type="checkbox" data-f="ativo" ${G.ativo ? 'checked' : ''}> Aparece na hora de fazer a encomenda</label>${ed ? '<p class="dica">Mudar o preço vale de hoje em diante. As encomendas já feitas não mudam.</p>' : ''}${historico(p.precos)}`,
    pe: `${ed ? `<button type="button" class="btn perigo peq" data-m="apagar" aria-label="Apagar personalização">${I.lixo}</button>` : ''}<span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Salvar</button>` });
  const exemplo = () => { const c = num(G.cada), v = num(G.preco), q = c * 3 + Math.ceil(c / 2); $('#z-ex', m).innerHTML = c >= 1 && v > 0 ? `${c * 2} doces: <b>${brl(C.contaPers({ qtd: c * 2, cada: c, valor: v }).valor)}</b>${c > 1 ? ` · ${q} doces: <b>${brl(C.contaPers({ qtd: q, cada: c, valor: v }).valor)}</b> (arredonda para cima)` : ''}` : ''; }; exemplo();
  m.addEventListener('input', (ev) => { const el = ev.target, f = el.dataset.f; if (!f) return; m.mexeu = true; if (f === 'cada') el.value = el.value.replace(/\D/g, ''); G[f] = f === 'ativo' ? el.checked : el.value; exemplo(); });
  m.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return;
    if (b.dataset.m === 'apagar' && await confirmar(`Apagar <b>${esc(p.nome)}</b>? As encomendas que já usaram continuam com o nome e o valor.`, 'Apagar')) await travado(b, async () => { await gravar(apagar('config', p.id)); m.fechar(); aviso('Personalização apagada'); });
    if (b.dataset.m === 'ok') {
      const nome = G.nome.trim(), cada = num(G.cada); if (!nome) { aviso('Falta o nome'); return $('#z-n', m).focus(); } if (!(cada >= 1)) { aviso('Escreva a cada quantos doces'); return $('#z-c', m).focus(); } if (!(num(G.preco) > 0)) { aviso('Falta o valor'); return $('#z-p', m).focus(); }
      await travado(b, async () => { const d = { tipo: 'pers', nome, cada, precos: C.comPreco(p.precos, G.preco), obs: G.obs.trim(), ativo: G.ativo }; const op = ed ? mudar('config', p.id, d) : por('config', { ...d, ordem: Math.max(-1, ...persOrdenadas().map((x) => num(x.ordem))) + 1 }); await gravar(op); m.fechar(); aviso('Personalização salva'); depois?.({ ...op.d, id: op.id }); });
    }
  });
  if (!ed) setTimeout(() => $('#z-n', m)?.focus(), 60);
}
function fCaixinha(c = {}) {
  const ed = !!c.id; let modo = c.modo || 'fechado', pid = c.produtoId || '';
  const caixas = S.produtos.filter((p) => p.grupo === 'encomenda').sort(porNome);
  const m = abrirModal({ titulo: ed ? `Caixinha de ${num(c.un)}` : 'Novo tamanho', peq: true, corpo: '', pe: `${ed ? `<button type="button" class="btn perigo peq" data-m="apagar" aria-label="Apagar tamanho">${I.lixo}</button>` : ''}<span class="resumo"></span><button type="button" class="btn prim" data-m="ok">Salvar</button>` });
  const G = { un: c.un ? String(c.un) : '', preco: decFixo(C.vigente(c.precos)), ativo: c.ativo !== false };
  const de = () => { const p = S.prod[pid]; $('.modal-corpo', m).innerHTML = `${campo('x-u', 'Quantos doces cabem', `<input id="x-u" inputmode="numeric" value="${esc(G.un)}" autocomplete="off" maxlength="3">`)}
    <div class="campo"><span class="rot">Como cobra</span><div class="segs largo">${[['fechado', 'Preço fechado'], ['soma', 'Caixa + doces']].map(([v, t]) => `<button type="button" data-m="modo" data-v="${v}" aria-selected="${v === modo}">${t}</button>`).join('')}</div><span class="ajuda">${modo === 'soma' ? 'O preço abaixo é só o da caixinha. O de cada doce entra sozinho, pela categoria.' : 'Um valor só, com os doces dentro.'}</span></div>
    ${campo('x-p', modo === 'soma' ? 'Preço da caixinha vazia' : 'Preço da caixinha cheia', inpR$('x-p', G.preco))}
    ${campo('x-e', 'Embalagem que ela gasta', `<select id="x-e"><option value="">Nenhuma</option>${caixas.map((x) => `<option value="${esc(x.id)}" ${x.id === pid ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select>`)}
    ${p && C.precoEmb(p) === null ? `<button type="button" class="obs alerta" data-m="pr">${I.alerta}<span>${esc(p.nome)} está sem preço. Toque para pôr.</span></button>` : ''}
    <label class="check-linha"><input type="checkbox" id="x-a" ${G.ativo ? 'checked' : ''}> Aparece na hora de fazer a encomenda</label>${historico(c.precos)}`; }; de();
  m.addEventListener('input', (ev) => { if (ev.target.id === 'x-u') G.un = ev.target.value.replace(/\D/g, ''); if (ev.target.id === 'x-p') G.preco = ev.target.value; if (ev.target.id === 'x-a') G.ativo = ev.target.checked; if (ev.target.id === 'x-e') { pid = ev.target.value; de(); } });
  m.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return;
    if (b.dataset.m === 'modo') { modo = b.dataset.v; de(); } if (b.dataset.m === 'pr') pedirPreco(S.prod[pid], de);
    if (b.dataset.m === 'apagar' && await confirmar(`Apagar a caixinha de <b>${num(c.un)}</b>? As encomendas já feitas não mudam.`, 'Apagar')) await travado(b, async () => { await gravar(apagar('caixinhas', c.id)); m.fechar(); aviso('Tamanho apagado'); });
    if (b.dataset.m === 'ok') { const un = num(G.un); if (!(un >= 1 && un <= 100)) return aviso('Escreva quantos doces cabem'); if (S.caixinhas.some((x) => x.id !== c.id && num(x.un) === un && (x.modo || 'fechado') === modo)) return aviso('Já existe uma caixinha assim', true); await travado(b, async () => { const d = { un, modo, produtoId: pid, ativo: G.ativo, precos: String(G.preco).trim() ? C.comPreco(c.precos, G.preco) : (c.precos || []) }; await gravar(ed ? mudar('caixinhas', c.id, d) : por('caixinhas', d)); m.fechar(); aviso('Caixinha salva'); }); }
  });
}

/* ================= Configurações ================= */
export const NAV_INFO = { inicio: 'Início', agenda: 'Agenda', mercado: 'Mercado', financeiro: 'Financeiro', estoque: 'Estoque', clientes: 'Clientes', sabores: 'Doces' };
export const ordemNav = () => { const n = (Array.isArray(S.conf.nav) ? S.conf.nav : []).filter((k, i, l) => NAV_INFO[k] && l.indexOf(k) === i); return [...n, ...NAV_PADRAO.filter((k) => !n.includes(k))]; };
export function vConfig() {
  const o = ordemNav();
  return `<div class="cabeca"><div><h1>Configurações</h1></div></div>
    <div class="card"><h3>Ordem do menu</h3><p class="dica sem">No celular, os 4 primeiros ficam na barra de baixo.</p><ol class="ordem">${o.map((k, i) => `<li class="${i < 4 ? 'barra-cel' : ''}">${I[k]}<span>${NAV_INFO[k]}</span><button class="icone-btn" data-acao="nav-mover" data-k="${k}" data-v="-1" ${i ? '' : 'disabled'} aria-label="Subir ${NAV_INFO[k]}">${I.cima}</button><button class="icone-btn" data-acao="nav-mover" data-k="${k}" data-v="1" ${i < o.length - 1 ? '' : 'disabled'} aria-label="Descer ${NAV_INFO[k]}">${I.baixo}</button></li>`).join('')}</ol></div>
    <div class="card"><h3>Sinal</h3><p class="dica sem">Quanto do valor você pede para confirmar.</p><div class="chips">${[30, 40, 50, 60, 100].map((p) => `<button class="chip sem-cor" data-acao="sinal-pct" data-v="${p}" aria-pressed="${num(S.conf.sinalPct) === p}">${p}%</button>`).join('')}</div></div>
    <div class="card"><h3>Cópia de segurança</h3><p class="dica sem">Baixa um arquivo com tudo: clientes, encomendas, estoque e financeiro. Guarde num lugar só seu.</p><button class="btn" data-acao="backup">${I.baixar} Baixar cópia</button></div>
    ${MODO_NUVEM ? `<div class="card"><h3>Conta</h3><p class="sem">${esc(S.user?.email)}</p><p class="dica">Sair apaga os dados guardados neste aparelho. Na nuvem continua tudo.</p><button class="btn" data-acao="sair">${I.sair} Sair</button></div>` : ''}`;
}

export const acoes = {
  'novo-cli': () => fCliente(), 'cli-editar': (b) => fCliente(S.cli[b.dataset.id]),
  'cli-apagar': async (b) => { const c = S.cli[b.dataset.id], n = S.encomendas.filter((e) => e.clienteId === c.id).length; if (!await confirmar(`Apagar <b>${esc(c.nome)}</b>?${n ? ` ${n === 1 ? 'A encomenda continua' : `As ${n} encomendas continuam`} no histórico.` : ''}`, 'Apagar')) return; await gravar(apagar('clientes', c.id)); aviso('Cliente apagado'); location.hash = '#/clientes'; },
  'aba-sab': (b) => { UI.abaSab = b.dataset.v; amb.render(); }, 'novo-sab': () => fSabor(), 'sab-editar': (b) => fSabor(S.sab[b.dataset.id]), 'nova-cat': () => fCategoria(), 'cat-editar': (b) => fCategoria(S.cat[b.dataset.id]), 'nova-pers': () => fPers(), 'pers-editar': (b) => fPers(S.pers[b.dataset.id]), 'nova-cx': () => fCaixinha(), 'cx-editar': (b) => fCaixinha(S.cx[b.dataset.id]),
  'nav-mover': (b) => { const o = ordemNav(), i = o.indexOf(b.dataset.k), j = i + +b.dataset.v; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; return gravar(mudar('config', 'app', { nav: o })); },
  'sinal-pct': (b) => gravar(mudar('config', 'app', { sinalPct: r2(+b.dataset.v) })),
  backup: () => { const d = Object.fromEntries(COLECOES.map((c) => [c, S[c]])); const u = URL.createObjectURL(new Blob([JSON.stringify({ app: 'eclipse', em: new Date().toISOString(), ...d }, null, 1)], { type: 'application/json' })); const a = document.createElement('a'); a.href = u; a.download = `eclipse-copia-${hoje()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); aviso('Cópia baixada'); },
};
export { pct };

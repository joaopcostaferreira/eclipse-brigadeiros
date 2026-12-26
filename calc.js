// Contas do app, sem tela: preços por data, receitas, estoque por lote (gasta primeiro o mais antigo), custo e lucro.
// Tudo aqui é função pura, para dar para testar sozinho (testes\calc.teste.mjs).

export const EPS = 1e-6;
export const r2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
export const num = (v) => {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  const s = String(v ?? '').trim().replace(/\s|R\$/g, '');
  if (!s) return 0;
  const n = parseFloat(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);
  return isFinite(n) ? n : 0;
};
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const hoje = () => iso(new Date());
export const normal = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/* ---------- Preços com histórico: [{ valor, desde }] ---------- */
const porData = (h) => [...h].sort((a, b) => String(a.desde).localeCompare(String(b.desde)));
export function vigente(hist, data) {
  if (!Array.isArray(hist) || !hist.length) return null;
  const ord = porData(hist);
  let v = ord[0];
  for (const h of ord) { if (h.desde <= (data || hoje())) v = h; else break; }
  return num(v.valor);
}
export function comPreco(hist, valor, desde = hoje()) {
  const lista = [...(hist || [])];
  const v = r2(num(valor));
  if (lista.length && r2(vigente(lista, desde)) === v && lista.some((h) => h.desde <= desde)) return lista;
  const j = lista.findIndex((h) => h.desde === desde);
  if (j >= 0) lista[j] = { valor: v, desde }; else lista.push({ valor: v, desde });
  return porData(lista).slice(-60);
}
// Produto do supermercado: preço é da embalagem inteira; emb = quanto vem nela (g, ml ou unidades).
export const precoEmb = (p, data) => vigente(p?.precos, data);
export const custoUn = (p, data) => { const v = precoEmb(p, data); const e = num(p?.emb) || 1; return v === null ? 0 : v / e; };

/* ---------- Receita do sabor ---------- */
export function rendimento(s) {
  const rc = s?.receita; if (!rc) return 0;
  if (num(rc.massaG) > 0 && num(s.pesoG) > 0) return Math.floor(num(rc.massaG) / num(s.pesoG));
  return num(rc.rende);
}
export const temReceita = (s) => !!(s?.receita?.itens?.length && rendimento(s) > 0);
export function custoSabor(s, prod, data) {
  if (temReceita(s)) {
    const t = s.receita.itens.reduce((a, i) => a + num(i.qtd) * custoUn(prod[i.produtoId], data), 0);
    return t / rendimento(s);
  }
  return vigente(s?.custos, data);
}

/* ---------- Encomenda ---------- */
export const ehAdicional = (i, cat = {}) => !!(i.adicional ?? cat[i.categoriaId]?.adicional);
// Todos os doces da encomenda, avulsos e dentro das caixinhas, numa lista só.
export function linhasDoces(e, cat = {}) {
  const l = [];
  for (const i of e.itens || []) if (!ehAdicional(i, cat)) l.push({ saborId: i.saborId, nome: i.nome, qtd: num(i.qtd), custoUnit: num(i.custoUnit), pesoG: num(i.pesoG) });
  for (const c of e.caixas || []) for (const s of c.sabores || []) l.push({ saborId: s.saborId, nome: s.nome, qtd: num(s.qtd) * num(c.qtd), custoUnit: num(s.custoUnit), pesoG: num(s.pesoG) });
  return l.filter((x) => x.qtd > 0);
}
// Valor de uma caixinha: fechado, ou embalagem + soma dos doces.
export const valorCaixa = (c) => r2(num(c.precoCaixa) + (c.modo === 'soma' ? (c.sabores || []).reduce((a, s) => a + num(s.qtd) * num(s.precoUnit), 0) : 0));

// Personalização cobra por bloco de doces (ex.: R$ 5 a cada 25). Bloco começado conta inteiro. qtd 0 = todos os doces da encomenda.
export function contaPers(p, total = 0) {
  const qtd = num(p.qtd) || num(total);
  const blocos = Math.ceil(qtd / (num(p.cada) || 1) - EPS);
  return { qtd, blocos, valor: r2(blocos * num(p.valor)) };
}

// Custo digitado à mão, para sabor sem receita: vale o guardado na encomenda; se não tinha, o que está no cadastro.
const custoMao = (l, ctx) => l.custoUnit || num(vigente(ctx.sab[l.saborId]?.custos)) || 0;

export const GRUPOS = ['doce', 'encomenda'];
export function precisa(e, ctx) {
  const g = { doce: {}, encomenda: {} };
  const soma = (pid, q) => { const p = ctx.prod[pid]; if (!p || !(q > 0)) return; const o = g[p.grupo === 'encomenda' ? 'encomenda' : 'doce']; o[pid] = (o[pid] || 0) + q; };
  for (const l of linhasDoces(e, ctx.cat)) {
    const s = ctx.sab[l.saborId];
    if (!temReceita(s)) continue;
    const f = l.qtd / rendimento(s);
    s.receita.itens.forEach((i) => soma(i.produtoId, num(i.qtd) * f));
  }
  (e.caixas || []).forEach((c) => soma(c.produtoId, num(c.qtd)));
  (e.extras || []).forEach((x) => x.produtoId && soma(x.produtoId, num(x.qtd)));
  return g;
}

export const porEntrega = (a, b) => (a.dataEntrega || '').localeCompare(b.dataEntrega || '') || (a.horaEntrega || '').localeCompare(b.horaEntrega || '') || String(a.id).localeCompare(String(b.id));
const porLote = (a, b) => String(a.data || '').localeCompare(String(b.data || '')) || String(a.criadoEm || '').localeCompare(String(b.criadoEm || '')) || String(a.id).localeCompare(String(b.id));
export const vencido = (l, dia = hoje()) => !!l.validade && l.validade < dia;

// Reparte o estoque entre as encomendas abertas, da entrega mais próxima para a mais longe.
// Cada uma usa primeiro o lote mais antigo. O que foi comprado para outra encomenda aberta só entra se sobrar.
export function planejar(ctx) {
  const abertas = ctx.encomendas.filter((e) => !e.entregue).sort(porEntrega);
  const ids = new Set(abertas.map((e) => e.id));
  const livres = {};
  [...ctx.lotes].filter((l) => num(l.resta) > EPS && !vencido(l)).sort(porLote).forEach((l) => { (livres[l.produtoId] = livres[l.produtoId] || []).push({ ...l, resta: num(l.resta) }); });
  const plano = {};
  const tirar = (alvo, lotes) => {
    for (const l of lotes) {
      if (alvo.falta <= EPS) break;
      const q = Math.min(l.resta, alvo.falta);
      if (q <= EPS) continue;
      l.resta -= q; alvo.falta -= q;
      alvo.partes.push({ loteId: l.id, qtd: q, custoUn: num(l.custoUn) });
    }
    if (alvo.falta <= EPS) alvo.falta = 0;
  };
  for (const e of abertas) {
    const g = precisa(e, ctx);
    plano[e.id] = {};
    for (const grupo of GRUPOS) {
      if (e.baixa?.[grupo]) continue;
      for (const [pid, q] of Object.entries(g[grupo])) {
        const alvo = { grupo, precisa: q, falta: q, partes: [] };
        plano[e.id][pid] = alvo;
        tirar(alvo, (livres[pid] || []).filter((l) => !l.encomendaId || l.encomendaId === e.id || !ids.has(l.encomendaId)));
      }
    }
  }
  for (const e of abertas) for (const [pid, alvo] of Object.entries(plano[e.id])) if (alvo.falta > 0) tirar(alvo, livres[pid] || []);
  const sobra = {};
  Object.entries(livres).forEach(([pid, ls]) => { sobra[pid] = ls.reduce((a, l) => a + l.resta, 0); });
  return { porEnc: plano, sobra };
}

export const recebido = (e, movs) => r2(movs.filter((m) => m.encomendaId === e.id && m.tipo === 'entrada').reduce((a, m) => a + num(m.valor), 0));

export function contas(e, ctx) {
  const linhas = linhasDoces(e, ctx.cat);
  // Caixinha sem os sabores escolhidos conta os doces pelo tamanho, e o custo fica em aberto.
  const vazias = (e.caixas || []).filter((c) => num(c.qtd) > 0 && !(c.sabores || []).some((s) => num(s.qtd)));
  const qtd = linhas.reduce((a, l) => a + l.qtd, 0) + vazias.reduce((a, c) => a + num(c.un) * num(c.qtd), 0);
  const peso = linhas.reduce((a, l) => a + l.qtd * l.pesoG, 0);
  const vendaDoces = (e.itens || []).reduce((a, i) => a + num(i.qtd) * num(i.precoUnit), 0);
  const vendaCaixas = (e.caixas || []).reduce((a, c) => a + num(c.qtd) * valorCaixa(c), 0);
  const extrasCobrado = (e.extras || []).reduce((a, x) => a + num(x.cobrado), 0);
  const vendaPers = (e.pers || []).reduce((a, p) => a + contaPers(p, qtd).valor, 0);
  const desconto = num(e.desconto);
  const venda = r2(vendaDoces + vendaCaixas + vendaPers + extrasCobrado - desconto);

  const plano = ctx.plano?.porEnc?.[e.id] || {};
  const custo = { doce: 0, encomenda: 0 };
  const semPreco = new Set();
  for (const g of GRUPOS) {
    if (e.baixa?.[g]) (e.consumo || []).filter((c) => c.grupo === g).forEach((c) => { custo[g] += num(c.custo); });
    else for (const [pid, a] of Object.entries(plano)) {
      if (a.grupo !== g) continue;
      const cu = custoUn(ctx.prod[pid]);
      if (a.falta > 0 && !cu) semPreco.add(ctx.prod[pid].nome);
      custo[g] += a.partes.reduce((s, p) => s + p.qtd * p.custoUn, 0) + a.falta * cu;
    }
  }
  // Sabor sem receita cadastrada: vale o custo digitado à mão, guardado na encomenda.
  const semRec = linhas.filter((l) => !temReceita(ctx.sab[l.saborId]));
  const semReceita = e.baixa?.doce ? num(e.baixa.doce.semReceita) : semRec.reduce((a, l) => a + l.qtd * custoMao(l, ctx), 0);
  const custoExtras = (e.extras || []).filter((x) => !x.produtoId).reduce((a, x) => a + num(x.custo), 0);
  const vars = ctx.movs.filter((m) => m.encomendaId === e.id && m.tipo === 'saida' && m.variavel);
  const custoVar = vars.reduce((a, m) => a + num(m.valor), 0);
  const custoTotal = r2(custo.doce + custo.encomenda + semReceita + custoExtras + custoVar);
  const lucro = r2(venda - custoTotal);
  const incompleto = e.baixa?.doce ? !!e.baixa.doce.incompleto : vazias.length > 0 || semRec.some((l) => !custoMao(l, ctx));
  const rec = recebido(e, ctx.movs);
  const faltaItens = Object.values(plano).filter((a) => a.falta > EPS).length + (e.extras || []).filter((x) => !x.produtoId && num(x.custo) > 0 && !x.pago).length;
  const et = e.etapas || [];
  return {
    qtd, peso, vendaDoces: r2(vendaDoces), vendaCaixas: r2(vendaCaixas), vendaPers: r2(vendaPers), extrasCobrado: r2(extrasCobrado), desconto, venda,
    ingredientes: r2(custo.doce + semReceita), embalagens: r2(custo.encomenda + custoExtras), variavel: r2(custoVar), vars,
    custo: custoTotal, lucro, margem: venda > 0 ? lucro / venda : 0,
    incompleto, semReceita: [...new Set(semRec.filter((l) => !custoMao(l, ctx)).map((l) => l.nome))], semPreco: [...semPreco],
    recebido: rec, aReceber: r2(Math.max(0, venda - rec)), quitada: venda > 0 && rec >= venda - 0.009,
    faltaItens, feitas: et.filter((x) => x.feito).length, total: et.length,
  };
}

/* ---------- Baixa no estoque ---------- */
// Tira do estoque o que a encomenda usou e congela o custo. Devolve as gravações (ops) e o que muda na encomenda.
export function darBaixa(e, grupos, ctx, dia = hoje()) {
  const plano = planejar({ ...ctx, encomendas: [...ctx.encomendas.filter((x) => x.id !== e.id), { ...e, entregue: false }] }).porEnc[e.id] || {};
  const consumo = (e.consumo || []).filter((c) => !grupos.includes(c.grupo) || e.baixa?.[c.grupo]);
  const baixa = { ...(e.baixa || {}) };
  const usa = {};
  for (const g of grupos) {
    if (baixa[g]) continue;
    for (const [pid, a] of Object.entries(plano)) {
      if (a.grupo !== g) continue;
      const partes = a.partes.map((p) => ({ ...p }));
      if (a.falta > EPS) partes.push({ loteId: '', qtd: a.falta, custoUn: custoUn(ctx.prod[pid]) });
      partes.forEach((p) => { if (p.loteId) usa[p.loteId] = (usa[p.loteId] || 0) + p.qtd; });
      consumo.push({ produtoId: pid, nome: ctx.prod[pid].nome, un: ctx.prod[pid].un || 'un', grupo: g, qtd: a.precisa, falta: a.falta, custo: partes.reduce((s, p) => s + p.qtd * p.custoUn, 0), partes });
    }
    baixa[g] = { em: dia };
    if (g === 'doce') {
      const sr = linhasDoces(e, ctx.cat).filter((l) => !temReceita(ctx.sab[l.saborId]));
      baixa[g].semReceita = r2(sr.reduce((s, l) => s + l.qtd * custoMao(l, ctx), 0));
      baixa[g].incompleto = sr.some((l) => !custoMao(l, ctx));
    }
  }
  return { usa, muda: { consumo, baixa } };
}
// Devolve ao estoque o que a baixa tirou.
export function desfazerBaixa(e, grupos) {
  const volta = {};
  (e.consumo || []).filter((c) => grupos.includes(c.grupo)).forEach((c) => (c.partes || []).forEach((p) => { if (p.loteId) volta[p.loteId] = (volta[p.loteId] || 0) + num(p.qtd); }));
  const baixa = { ...(e.baixa || {}) };
  grupos.forEach((g) => { delete baixa[g]; });
  return { volta, muda: { consumo: (e.consumo || []).filter((c) => !grupos.includes(c.grupo)), baixa } };
}
// A encomenda mudou depois da baixa: devolve tudo e tira de novo com os números certos. Devolve o saldo por lote.
export function refazerBaixa(antiga, nova, ctx) {
  const grupos = GRUPOS.filter((g) => antiga.baixa?.[g]);
  const { volta, muda } = desfazerBaixa(antiga, grupos);
  const lotes = ctx.lotes.map((l) => volta[l.id] ? { ...l, resta: num(l.resta) + volta[l.id] } : l);
  const r = darBaixa({ ...nova, ...muda }, grupos, { ...ctx, lotes });
  grupos.forEach((g) => { r.muda.baixa[g].em = antiga.baixa[g].em || hoje(); });
  const saldo = {};
  Object.entries(volta).forEach(([id, q]) => { saldo[id] = (saldo[id] || 0) + q; });
  Object.entries(r.usa).forEach(([id, q]) => { saldo[id] = (saldo[id] || 0) - q; });
  return { saldo, muda: r.muda };
}

/* ---------- Lista de compras ---------- */
// escopo: 'tudo' ou o id de uma encomenda. Cada linha diz quanto falta e quantas embalagens comprar.
export function listaCompras(escopo, ctx) {
  const itens = {}, extras = [];
  const add = (pid, falta, motivo, precisaQ = 0) => { const o = itens[pid] = itens[pid] || { produtoId: pid, falta: 0, precisa: 0, motivos: [] }; o.falta += falta; o.precisa += precisaQ; if (motivo && !o.motivos.includes(motivo)) o.motivos.push(motivo); };
  const encs = ctx.encomendas.filter((e) => (escopo === 'tudo' ? !e.entregue : e.id === escopo)).sort(porEntrega);
  for (const e of encs) {
    for (const [pid, a] of Object.entries(ctx.plano.porEnc[e.id] || {})) if (a.falta > EPS) add(pid, a.falta, e.id, a.precisa);
    (e.extras || []).forEach((x, idx) => { if (!x.produtoId && num(x.custo) > 0 && !x.pago) extras.push({ encomendaId: e.id, idx, desc: x.desc || 'Extra', valor: num(x.custo) }); });
  }
  if (escopo === 'tudo') {
    for (const p of Object.values(ctx.prod)) {
      const sobra = ctx.plano.sobra[p.id] || 0;
      const min = num(p.minimo);
      if (min > 0 && sobra < min - EPS) add(p.id, min - sobra, 'minimo');
      if (num(p.naLista) > 0) { add(p.id, 0, 'lista'); itens[p.id].extraPac = num(p.naLista); }
    }
  }
  const lista = Object.values(itens).filter((i) => ctx.prod[i.produtoId]).map((i) => {
    const p = ctx.prod[i.produtoId];
    const pacotes = Math.max(Math.ceil(i.falta / (num(p.emb) || 1) - 1e-4), i.extraPac || 0, 1);
    return { ...i, pacotes, preco: precoEmb(p) };
  });
  return { itens: lista, extras };
}

/* ---------- Financeiro ---------- */
// "perda" (produto vencido) não entra no saldo: o dinheiro já tinha saído na compra.
export function balanco(movs) {
  const s = (t) => r2(movs.filter((m) => m.tipo === t).reduce((a, m) => a + num(m.valor), 0));
  const entrou = s('entrada'), saiu = s('saida');
  return { entrou, saiu, saldo: r2(entrou - saiu), perdas: s('perda') };
}
export function gastosPorCategoria(movs) {
  const c = {};
  const soma = (k, v) => { c[k] = (c[k] || 0) + v; };
  movs.filter((m) => m.tipo === 'saida').forEach((m) => {
    if (m.itens?.length) m.itens.forEach((i) => soma(i.grupo === 'encomenda' ? 'Embalagens' : 'Ingredientes', num(i.valor)));
    else soma(m.categoria || 'Outros', num(m.valor));
  });
  return Object.entries(c).map(([k, v]) => [k, r2(v)]).sort((a, b) => b[1] - a[1]);
}

/* ---------- Orçamento ---------- */
const reais = (n) => `R$ ${r2(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export function nomeOrcamento(nome, proprio) {
  if (String(proprio || '').trim()) return proprio.trim();
  const n = normal(nome);
  if (/^(brigadeiro|beijinho|casadinho|surpresinha|bicho|olho)/.test(n)) return nome;
  if (/^ninho colorido/.test(n)) return 'Brigadeiro de Ninho Personalizado';
  if (/^(tradicional|branco|meio amargo|tie dye|napolitano)$/.test(n)) return `Brigadeiro ${nome}`;
  return `Brigadeiro de ${nome}`;
}
export function textoOrcamento(e, ctx, op = {}) {
  const L = [`🤎 Orçamento Eclipse Brigadeiros${op.atualizado ? ' Atualizado' : ''}:`, ''];
  const bloco = (nome, ...linhas) => { L.push(`· ${nome}`); linhas.forEach((x) => L.push(`– ${x}`)); L.push(''); };
  const doces = new Map(); let adic = 0; const adicNomes = [];
  for (const i of e.itens || []) {
    if (!num(i.qtd)) continue;
    if (ehAdicional(i, ctx.cat)) { adic += num(i.qtd) * num(i.precoUnit); const n = normal(i.categoriaNome || i.nome); if (!adicNomes.includes(n)) adicNomes.push(n); continue; }
    const k = nomeOrcamento(i.nome, ctx.sab[i.saborId]?.nomeOrc);
    const o = doces.get(k) || { q: 0, v: 0 }; o.q += num(i.qtd); o.v += num(i.qtd) * num(i.precoUnit); doces.set(k, o);
  }
  doces.forEach((o, k) => bloco(k, `Quantidade: ${o.q} unidade${o.q > 1 ? 's' : ''}`, `Valor proporcional: ${reais(o.v)}`));
  for (const c of e.caixas || []) {
    if (!num(c.qtd)) continue;
    const sab = (c.sabores || []).filter((s) => num(s.qtd)).map((s) => `${num(s.qtd)} ${s.nome}`).join(', ');
    bloco(`Caixinha com ${num(c.un)} doces`, `Quantidade: ${num(c.qtd)} caixinha${num(c.qtd) > 1 ? 's' : ''}`, ...(sab ? [`Em cada uma: ${sab}`] : []), `Valor proporcional: ${reais(num(c.qtd) * valorCaixa(c))}`);
  }
  if (adic) bloco(`Personalização — ${adicNomes.join(' e ')}`, `Valor adicional: ${reais(adic)}`);
  const total = contas(e, ctx).qtd;
  for (const p of e.pers || []) { const c = contaPers(p, total); if (c.valor) bloco(`Personalização — ${p.nome}`, `Quantidade: ${c.qtd} unidade${c.qtd > 1 ? 's' : ''}`, `Valor adicional: ${reais(c.valor)}`); }
  for (const x of e.extras || []) if (num(x.cobrado)) bloco(x.desc || 'Extra', `Valor: ${reais(x.cobrado)}`);
  if (num(e.desconto)) bloco('Desconto', `Valor: – ${reais(e.desconto)}`);
  L.pop();
  L.push('_______________________');
  L.push(`Total geral: ${reais(contas(e, ctx).venda)}`);
  if (op.sinal) L.push('', `Sinal para confirmar: ${reais(op.sinal)}`);
  if (op.entrega) L.push(...(op.sinal ? [] : ['']), `Entrega: ${op.entrega}`);
  return L.join('\n');
}

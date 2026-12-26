// Passa os dados de uma versão do app para a outra, uma vez só. Os ids são fixos: rodar duas vezes não duplica nada.
import { contas, hoje, num, normal, r2 } from './calc.js';

export const VERSAO = 3;
export const NAV_PADRAO = ['inicio', 'agenda', 'mercado', 'financeiro', 'estoque', 'clientes', 'sabores'];
export const CONFIG_PADRAO = { versao: VERSAO, nav: NAV_PADRAO, sinalPct: 50, orcSinal: false, orcEntrega: false };

export const ETAPAS = [
  ['orcamento', 'Orçamento enviado'], ['sinal', 'Sinal recebido'], ['compra', 'Compra dos ingredientes'], ['massa', 'Produção das massas'],
  ['enrolar', 'Enrolar e decorar'], ['embalar', 'Embalagem'], ['entrega', 'Entrega'],
];
export const tipoEtapa = (x) => x.tipo || (ETAPAS.find(([, n]) => normal(n) === normal(x.nome)) || [''])[0];

// Itens que o João pediu. O tamanho da embalagem é o mais comum no mercado: dá para trocar em cada item.
const PRODUTOS = [
  ['leite_condensado', 'Leite condensado', 'lata', 395, 'g'], ['creme_de_leite', 'Creme de leite', 'caixinha', 200, 'g'], ['leite_em_po', 'Leite em pó', 'leitepo', 400, 'g'],
  ['leite_em_po_fino', 'Leite em pó fino', 'leitepofino', 400, 'g'], ['chocolate_em_po', 'Chocolate em pó', 'pacote', 200, 'g'], ['coco_ralado', 'Coco ralado', 'coco', 100, 'g'],
  ['leite_de_coco', 'Leite de coco', 'garrafa', 200, 'ml'], ['morango', 'Morango', 'morango', 250, 'g'], ['uva', 'Uva', 'uva', 500, 'g'], ['maracuja', 'Maracujá', 'maracuja', 1, 'un'],
  ['mini_oreo', 'Mini Oreo', 'minioreo', 35, 'g'], ['oreo', 'Oreo', 'biscoito', 90, 'g'], ['amendoim', 'Amendoim', 'amendoim', 500, 'g'], ['granulado', 'Granulado', 'granulado', 150, 'g'],
  ['confete', 'Confete', 'confete', 150, 'g'],
];
const EMBALAGENS = [['laco', 'Laço', 'laco'], ['forminha_flor', 'Forminha flor', 'forminhaflor'], ['forminha_transparente', 'Forminha transparente', 'forminhatransp']];
const CAIXAS = [[2, 7], [4, 15], [6, 18], [8, 23], [9, 25], [12, 28], [16, 35]];

// Personalizações moram na coleção "config", com tipo 'pers': [id, nome]. O preço é por bloco de doces.
const PERS = [['pers_carimbo', 'Carimbo'], ['pers_formato', 'Formato especial'], ['pers_arte', 'Arte sobre o doce']];
const persIniciais = (S, agora) => PERS.filter(([id]) => !(S.config || []).some((c) => c.id === id)).map(([id, nome], ordem) => ({ op: 'por', c: 'config', id, d: { tipo: 'pers', nome, cada: 25, precos: [{ valor: 5, desde: '2026-01-01' }], ativo: true, ordem, criadoEm: agora } }));

// Versão 2 para a 3: cria as personalizações e troca os desenhos repetidos. Quem já trocou o desenho à mão fica como está.
export function montarV3(S) {
  const ops = persIniciais(S, new Date().toISOString());
  const novo = { ...Object.fromEntries([...PRODUTOS, ...EMBALAGENS].map(([k, , icone]) => ['prd_' + k, icone])), ...Object.fromEntries(CAIXAS.map(([un]) => [`prd_caixa_${un}`, `caixa${un}`])) };
  (S.produtos || []).forEach((p) => { if (novo[p.id] && p.icone !== novo[p.id] && ['biscoito', 'leitepo', 'forminha', 'caixa'].includes(p.icone)) ops.push({ op: 'mudar', c: 'produtos', id: p.id, d: { icone: novo[p.id] } }); });
  ops.push({ op: 'mudar', c: 'config', id: 'app', d: { versao: 3 } });
  return ops;
}

export function montarMigracao(S) {
  const agora = new Date().toISOString();
  const ops = [];
  const por = (c, id, d) => ops.push({ op: 'por', c, id, d: { ...d, criadoEm: agora } });
  const existe = (c, id) => (S[c] || []).some((x) => x.id === id);

  PRODUTOS.forEach(([k, nome, icone, emb, un], ordem) => { if (!existe('produtos', 'prd_' + k)) por('produtos', 'prd_' + k, { nome, grupo: 'doce', icone, emb, un, precos: [], minimo: 0, naLista: 0, ordem }); });
  EMBALAGENS.forEach(([k, nome, icone], i) => { if (!existe('produtos', 'prd_' + k)) por('produtos', 'prd_' + k, { nome, grupo: 'encomenda', icone, emb: 1, un: 'un', precos: [], minimo: 0, naLista: 0, ordem: 100 + i }); });

  // Caixinhas deixam de ser categoria/sabor e viram tamanhos de venda, com o mesmo preço.
  CAIXAS.forEach(([un, preco]) => {
    const velha = (S.categorias || []).find((c) => c.id === `cat_cx${un}`);
    if (!existe('produtos', `prd_caixa_${un}`)) por('produtos', `prd_caixa_${un}`, { nome: `Caixa para ${un} doces`, grupo: 'encomenda', icone: `caixa${un}`, emb: 1, un: 'un', precos: [], minimo: 0, naLista: 0, ordem: 110 + un });
    if (!existe('caixinhas', `cx_${un}`)) por('caixinhas', `cx_${un}`, { un, modo: 'fechado', precos: velha?.precos?.length ? velha.precos : [{ valor: preco, desde: '2026-01-01' }], produtoId: `prd_caixa_${un}`, ativo: true });
  });
  const ehCaixa = (c) => /^cat_cx\d+$/.test(c.id) || /^caixinha \d+/.test(normal(c.nome));
  const catsCaixa = new Set((S.categorias || []).filter(ehCaixa).map((c) => c.id));
  (S.sabores || []).filter((s) => catsCaixa.has(s.categoriaId)).forEach((s) => ops.push({ op: 'apagar', c: 'sabores', id: s.id }));
  catsCaixa.forEach((id) => ops.push({ op: 'apagar', c: 'categorias', id }));
  (S.categorias || []).filter((c) => /^(carimbo|ejetor)/.test(normal(c.nome))).forEach((c) => ops.push({ op: 'mudar', c: 'categorias', id: c.id, d: { adicional: true } }));

  // Encomendas antigas: o valor recebido vira entrada no financeiro e o custo fica congelado como estava.
  const cat = Object.fromEntries((S.categorias || []).map((c) => [c.id, c]));
  (S.encomendas || []).forEach((e) => {
    const d = {};
    const caixas = [], itens = [];
    (e.itens || []).forEach((i) => {
      const m = catsCaixa.has(i.categoriaId) || /^caixinha \d+/.test(normal(i.nome)) ? /(\d+)/.exec(i.nome) : null;
      if (m) caixas.push({ caixinhaId: `cx_${m[1]}`, un: num(m[1]), qtd: num(i.qtd), modo: 'fechado', precoCaixa: num(i.precoUnit), produtoId: '', sabores: [] });
      else itens.push(/^(carimbo|ejetor)/.test(normal(i.categoriaNome || i.nome)) ? { ...i, adicional: true } : i);
    });
    d.itens = itens; d.caixas = caixas;
    d.etapas = (e.etapas || []).map((x) => ({ ...x, tipo: tipoEtapa(x) }));
    const feita = (t) => d.etapas.some((x) => x.tipo === t && x.feito);
    const linhas = itens.filter((i) => !(i.adicional ?? cat[i.categoriaId]?.adicional));
    const manual = r2(linhas.reduce((a, i) => a + num(i.qtd) * num(i.custoUnit), 0));
    if (e.entregue || feita('massa')) d.baixa = { doce: { antiga: true, em: e.entregueEm || hoje(), semReceita: manual, incompleto: linhas.some((i) => !num(i.custoUnit)) || !linhas.length } };
    if (e.entregue || feita('embalar')) d.baixa = { ...d.baixa, encomenda: { antiga: true, em: e.entregueEm || hoje() } };
    d.consumo = [];
    d.extras = (e.extras || []).map((x) => ({ ...x, pago: x.pago || (e.entregue ? 'antigo' : '') }));
    d.custosReais = [];
    ops.push({ op: 'mudar', c: 'encomendas', id: e.id, d });
    (e.custosReais || []).forEach((x, i) => por('movimentos', `mig_custo_${e.id}_${i}`.slice(0, 80), { tipo: 'saida', data: x.data || hoje(), valor: num(x.valor), desc: x.desc || 'Custo', categoria: 'Outros', encomendaId: e.id, variavel: true }));
    const venda = contas({ ...e, ...d }, { cat, sab: {}, prod: {}, movs: [], lotes: [], plano: null }).venda;
    const rec = e.pagamento === 'pago' ? venda : e.pagamento === 'sinal' ? num(e.valorSinal) : 0;
    if (rec > 0) por('movimentos', `mig_rec_${e.id}`.slice(0, 80), { tipo: 'entrada', data: e.entregueEm || e.dataRecebida || hoje(), valor: rec, desc: e.titulo || e.clienteNome || 'Encomenda', categoria: 'Encomendas', encomendaId: e.id, sub: e.pagamento === 'pago' ? 'final' : 'sinal' });
  });
  ops.push(...persIniciais(S, agora));
  por('config', 'app', CONFIG_PADRAO);
  return ops;
}

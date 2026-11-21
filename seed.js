// Tabela antiga do Notion (preços de venda por categoria). Custo e peso começam vazios: a Eclipse preenche.
const DESDE = '2026-01-01';

const CATEGORIAS = [
  ['tradicional', 'Tradicional', 1.50, ['Tradicional', 'Leite em pó', 'Branco', 'Moranguinho', 'Beijinho']],
  ['diferenciados', 'Diferenciados', 1.75, ['Tie dye', 'Prestígio', 'Amendoim', 'Meio amargo', 'Surpresinha de uva', 'Kit Kat', 'Ninho com Nutella', 'Moranguinho com Nutella', 'Split', '4 leites', 'Casadinho', 'Sensação', 'Chocoball', 'Miçangas', 'Confete', 'Oreo']],
  ['premium', 'Premium', 1.90, ['Castanha de caju', 'Maracujá', 'Limão', 'Churros', 'Napolitano', 'Stikadinho', 'Lua de mel', 'Coco queimado com doce de leite']],
  ['ninho1', 'Ninho colorido 1 cor', 1.65, ['Ninho colorido 1 cor']],
  ['ninho2', 'Ninho colorido 2 cores', 1.70, ['Ninho colorido 2 cores']],
  ['carimbos', 'Carimbos', 5.00, ['Carimbo']],
  ['ejetores', 'Ejetores', 5.00, ['Ejetor']],
  ['cx2', 'Caixinha 2 unidades', 7.00, ['Caixinha 2 unidades']],
  ['cx4', 'Caixinha 4 unidades', 15.00, ['Caixinha 4 unidades']],
  ['cx6', 'Caixinha 6 unidades', 18.00, ['Caixinha 6 unidades']],
  ['cx8', 'Caixinha 8 unidades', 23.00, ['Caixinha 8 unidades']],
  ['cx9', 'Caixinha 9 unidades', 25.00, ['Caixinha 9 unidades']],
  ['cx12', 'Caixinha 12 unidades', 28.00, ['Caixinha 12 unidades']],
  ['cx16', 'Caixinha 16 unidades', 35.00, ['Caixinha 16 unidades']],
];

export function montarSeed(novoId) {
  const lista = [];
  CATEGORIAS.forEach(([chave, nome, preco, sabores], i) => {
    const catId = 'cat_' + chave;
    lista.push({ c: 'categorias', id: catId, d: { nome, ordem: i, precos: [{ valor: preco, desde: DESDE }] } });
    sabores.forEach(s => lista.push({ c: 'sabores', id: novoId(), d: { nome: s, categoriaId: catId, pesoG: null, custos: [], obs: '' } }));
  });
  return lista;
}

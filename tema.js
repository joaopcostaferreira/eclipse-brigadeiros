// Roda antes de tudo: não deixa o app abrir dentro de outra página e põe o tema certo antes de desenhar.
if (window.top !== window.self) { document.documentElement.hidden = true; throw new Error('O app não abre dentro de outra página.'); }
(function () {
  var t = null; try { t = localStorage.getItem('eclipse-tema'); } catch (e) {}
  if (t !== 'escuro' && t !== 'claro') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  document.documentElement.dataset.tema = t;
})();

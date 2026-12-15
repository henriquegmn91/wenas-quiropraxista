/* Essência: troca de imagem conforme o tratamento aberto */
(() => {
  const items = Array.from(document.querySelectorAll('.e-list details'));
  const imgs = Array.from(document.querySelectorAll('.e-chapter-img img'));
  items.forEach((d, i) => d.addEventListener('toggle', () => {
    if (!d.open) return;
    imgs.forEach((im, j) => im.classList.toggle('on', j === i));
    // navegadores sem suporte ao atributo name: fecha os outros
    items.forEach(o => { if (o !== d && o.open) o.open = false; });
  }));
})();

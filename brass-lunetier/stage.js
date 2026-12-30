'use strict';
/* The brass lunetier: a set of gouache paintings of the brass sculpture that
   stands on the counter at Lunettes Art Lab. Every scene shares one framing, so
   a cross-fade reads as movement. He wears glasses and never has eyes. */
const Stage = (() => {
  const box = document.getElementById('scene'), base = box.dataset.base || 'assets/scenes/', tail = box.dataset.tail || '';
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const url = n => (window.LAL_SCENES && window.LAL_SCENES[n]) || base + n + '.webp' + tail;
  const kept = {}; let now = '', want = '';

  const load = n => kept[n] = kept[n] || new Promise((ok, no) => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = () => { delete kept[n]; no(); }; i.src = url(n); });
  function scene(n) {
    if (n === want) return; want = n;
    load(n).then(i => {
      if (want !== n || now === n) return; now = n;
      const old = [...box.children].filter(c => c !== i); box.append(i); i.classList.remove('on'); void i.offsetWidth; i.classList.add('on');
      setTimeout(() => old.forEach(c => { if (c !== box.lastChild) c.remove(); }), CALM ? 0 : 750);
    }, () => { if (want === n) want = now; });
  }
  const ready = list => list.forEach(n => load(n).catch(() => {}));

  return { CALM, scene, ready, icon: k => url('icon-' + k), swatch: k => url('sheet-' + k) };
})();

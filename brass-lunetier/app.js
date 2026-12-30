'use strict';
/* ============================================================================
   Find Your Fit, hosted by the brass lunetier. The questions, points and
   reasons live in quiz.js, the paintings in stage.js.
   ============================================================================ */
{
const BOOK = 'https://lunettesartgroup.simplybook.net/v2/', SB = BOOK + '#book/service/';

const SERVICES = {
  eyetest: { title: 'Eye test', cta: 'Book eye test', url: SB + '9/', body: 'A full vision test and eye health check with our optometrist. Bulk billed if you are eligible for Medicare.' },
  contact: { title: 'Contact lens fitting', cta: 'Book lens fitting', url: SB + '13/', body: 'Vision, eye health and a precise lens fitting with our optometrist, with trial lenses if you need them.' },
  scan: { title: 'Personalised vision scan', cta: 'Book vision scan', url: SB + '16/', body: 'We measure how your eyes are built and how you move them, then design your lenses around both. It is not an eye test, so bring a current prescription.' },
  fit: { title: 'Signature frame fitting', cta: 'Book a fitting', url: SB + '4/', body: 'We study your nose, ears and face shape, then set each side of the frame so it stays put and your lenses sit where your eyes need them.' },
  fix: { title: 'Repair and nose pads', cta: 'Book a repair', url: SB + '7/', body: 'Custom nose pads, metal and plastic frame repairs, and corrections to how your own frame sits.' },
  lens: { title: 'New lenses, your frame', cta: 'Book new lenses', url: SB + '2/', body: 'We cut and fit new lenses in our own lab. Bring your prescription, or have your eyes tested here.' },
  style: { title: 'Face shape and styling', cta: 'Book a styling', url: SB + '17/', body: 'We read your face shape and proportions, shortlist frames that suit you, and can match a subtle lens tint to your skin tone.' },
  bespoke: { title: 'Bespoke eyewear', cta: 'Book a consultation', url: SB + '3/', body: 'A one-on-one design session with the maker. We handcraft the frame around your face in our Surry Hills studio.' },
  workshop: { title: 'One day eyewear workshop', cta: 'Book the workshop', url: SB + '12/', body: 'Cut, file and sand your own frame by hand in one day. No experience needed.' },
};
const ORDER = ['eyetest', 'contact', 'scan', 'fit', 'fix', 'lens', 'style', 'bespoke', 'workshop'];

/* ---------- what he does and says ---------- */
const SCENE = {                                   // the painting for each question; a list is read by concern
  cat: 'intro', newwhy: 'eye', fwhere: 'fit', fwhy: 'detail', wear: 'test', vsee: 'need', cl: 'contact', fstyle: 'frame', fgender: 'shape', fwidth: 'detail', fdesign: 'frame', fjaw: 'shape', fixwhat: 'fix', special: 'make', eyewhy: 'eye', test: 'test',
};
const SAY = {
  cat: 'Hello, have a seat. What brings you in?',
  newwhy: 'Your first pair. We take our time over those.',
  fwhere: 'Ah, fit. That is my favourite problem. Show me where it bothers you.',
  fwhy: 'I am measuring as you talk. Tell me a little more.',
  wear: 'Let us find out what your lenses are getting wrong.',
  vsee: 'I am writing this down. Pick everything you recognise.',
  cl: 'Contact lenses. Our optometrist looks after those.',
  fstyle: 'Two frames, one face. What makes it hard to choose?',
  fgender: 'This only gives me a size to start from.',
  fwidth: 'Width comes first. A good frame lines up with your face.',
  fdesign: 'Quiet or bold? Both can suit you.',
  fjaw: 'Last look at your face. A mirror helps.',
  fixwhat: 'Bring it over. I like old frames.',
  special: 'Now you are speaking my language.',
  eyewhy: 'Good idea. Everything starts from a clear prescription.',
  test: 'Nearly done. When did you last have your eyes tested?',
};

/* ---------- state ---------- */
let A = {}, cur = 1, auto = 0, sayT = 0, typeT = 0, outT = 0, sent = false;
const $ = id => document.getElementById(id), view = $('view'), bubble = $('bubble');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const flow = () => QUIZ.filter(q => !q.cond || q.cond(A));
const answered = q => [].concat(A[q.id] || []).length > 0;
const label = (q, k) => q.o.find(o => o[0] === k)[1];

/* ---------- recommendation ---------- */
function recommend() {
  const s = Object.fromEntries(ORDER.map(k => [k, 0]));
  flow().forEach(q => [].concat(A[q.id] || []).forEach(a => { const p = (POINTS[q.id] || {})[a]; for (const k in p) if (k in s) s[k] += p[k]; }));   // "trouble" has points but no page of its own, as in the first version
  const ranked = ORDER.slice().sort((a, b) => s[b] - s[a] || ORDER.indexOf(a) - ORDER.indexOf(b)), top = s[ranked[0]];
  return ranked.filter((k, n) => !n || s[k] >= 2 && s[k] >= top * .3).slice(0, 3);
}
const whyFor = key => [...new Set(flow().flatMap(q => [].concat(A[q.id] || []).filter(a => ((POINTS[q.id] || {})[a] || {})[key] > 0).map(a => WHY[a]).filter(Boolean)))].slice(0, 3);

/* ---------- his voice ---------- */
function say(text) {
  clearInterval(typeT); if (!text) return; $('ghost').textContent = text; $('live').textContent = ''; bubble.classList.remove('hide'); let i = Stage.CALM ? text.length - 1 : 0;
  typeT = setInterval(() => { i++; $('live').textContent = text.slice(0, i); if (i >= text.length) clearInterval(typeT); }, 28);
}

/* ---------- moving between steps: the questions from 1, then the result.
   The homepage banner is the welcome, so its button opens straight on the first question ---------- */
function reach(i) { const F = flow(); for (let k = 0; k < Math.min(i - 1, F.length); k++) if (!answered(F[k])) return k + 1; return Math.max(1, Math.min(F.length + 1, i)); }
function show(i, mode) {
  clearTimeout(auto); clearTimeout(sayT); clearTimeout(outT); cur = reach(i);
  try { history[mode === 'first' ? 'replaceState' : 'pushState']({ step: cur }, ''); } catch (e) { /* history is optional */ }
  paint(mode === 'first');
}
function paint(quick) {
  const F = flow(), q = F[cur - 1], done = cur > F.length;
  view.classList.add('out'); Stage.scene(done ? 'ready' : SCENE[q.id]);
  Stage.ready(done ? [] : q.id === 'cat' ? ['fit', 'frame', 'fix', 'eye', 'test'] : [F[cur] ? SCENE[F[cur].id] : 'ready']);
  outT = setTimeout(() => {
    view.classList.remove('out'); done ? result() : question(q);
    $('bar').hidden = cur === 1 || done; const at = Math.round(cur / F.length * 25);
    $('count').textContent = `${cur} of ${F.length}`;
    $('ticks').innerHTML = Array.from({ length: 26 }, (_, k) => `<li class="${k % 5 ? '' : 'big'} ${k <= at ? 'on' : ''}"></li>`).join('');
    $('panel').scrollTop = 0; if (!quick) { scrollTo({ top: 0, behavior: Stage.CALM ? 'auto' : 'smooth' }); const h = view.querySelector('h1,h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }, quick ? 0 : 200);
  sayT = setTimeout(() => say(done ? 'That is all I need. Here is what I suggest.' : SAY[q.id]), quick ? 700 : 350);
}
addEventListener('popstate', e => { clearTimeout(auto); clearTimeout(sayT); clearTimeout(outT); cur = reach(e.state && e.state.step || 1); paint(); });
$('back').addEventListener('click', () => show(cur - 1));

/* ---------- below the first question ---------- */
const FAQ = [
  ['What is a personalised vision scan?', 'A studio session that adds two measurements to your prescription: how your eyes are built (Rodenstock DNEye) and how they move (Stepper OPTI AI). We design your lenses from both. It is not an eye test, so bring a current prescription or book an eye test with us first.'],
  ['Do I need an eye test first?', 'If your last eye test was more than two years ago, book one with our optometrist first. Everything then starts from a current prescription.'],
  ['Can I bring glasses I bought elsewhere?', 'Yes. We can solve many fitting, nose pad and lens problems on the frame you already own.'],
];
const visit = (cta, url) => `<section class="book"><p class="label">Visit the studio</p><h2>Come and sit at the bench</h2><p>Eye tests, our own lens lab and hand fitting, all in one place. Trained in France by MOF lunetiers.</p>
      <a class="btn gold" href="${url}">${esc(cta)}</a><p>249 Riley Street, Surry Hills NSW 2010</p><p class="cap">Monday to Friday 10am to 6pm. Saturday and Sunday 10am to 4pm.</p></section>`;
const about = () => `<section class="block"><div class="rule"></div><h2>Services we may recommend</h2><div class="folds">${ORDER.map(k => `<details><summary>${esc(SERVICES[k].title)}</summary><p>${esc(SERVICES[k].body)}</p><a class="link" href="${SERVICES[k].url}">${esc(SERVICES[k].cta)}</a></details>`).join('')}</div></section>
    <section class="block"><div class="rule"></div><h2>Common questions</h2><div class="folds">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>
    ${visit('Book now', BOOK)}`;

/* ---------- a question ---------- */
function question(q) {
  const on = k => [].concat(A[q.id] || []).includes(k), none = q.o[q.o.length - 1][0];
  const text = l => { const p = q.id === 'cat' ? l.split(': ') : [l]; return p[1] ? `<b>${esc(p[0])}</b><small>${esc(p[1][0].toUpperCase() + p[1].slice(1))}</small>` : esc(l); };
  const first = q.id === 'cat', H = first ? 'h1' : 'h2', hint = first ? 'Choose the one that matters most. We ask six more questions at most, and you see your result without signing up.' : q.h;
  view.innerHTML = `${first ? '<p class="label">Find your fit</p>' : '<div class="rule"></div>'}<${H} style="--i:1">${esc(q.t)}</${H}>${hint ? `<p class="lead" style="--i:2">${esc(hint)}</p>` : ''}
    <div class="opts ${q.o.length > 3 ? 'two' : ''} ${q.many ? 'many' : ''}" role="group" aria-label="${esc(q.t)}" style="--i:3">${q.o.map(([k, l]) => `<button type="button" class="opt" data-k="${k}" aria-pressed="${on(k)}"><span>${text(l)}</span><i aria-hidden="true"></i></button>`).join('')}</div>
    ${q.many ? `<div class="actions next" style="--i:4"><button class="btn" id="next" type="button" ${answered(q) ? '' : 'disabled'}>Continue</button></div>` : ''}${first ? about() : ''}`;
  const box = view.querySelector('.opts'), mark = () => box.querySelectorAll('.opt').forEach(x => x.setAttribute('aria-pressed', on(x.dataset.k)));
  box.onclick = e => {
    const b = e.target.closest('.opt'); if (!b) return; const k = b.dataset.k;
    if (q.many) {
      let a = [].concat(A[q.id] || []); a = a.includes(k) ? a.filter(x => x !== k) : [...a, k];
      if (/none$/.test(none)) a = k === none ? a.filter(x => x === none) : a.filter(x => x !== none);   // "None of these" stands alone
      A[q.id] = a; mark(); $('next').disabled = !a.length; return;
    }
    if (q.id === 'cat' && A.cat !== k) A = {};
    A[q.id] = k; mark(); clearTimeout(auto); auto = setTimeout(() => show(cur + 1), 420);
  };
  if (q.many) $('next').onclick = () => show(cur + 1);
}

/* ---------- the result ---------- */
function result() {
  const recs = recommend(), top = SERVICES[recs[0]], rest = recs.slice(1), needTest = ['old', 'never'].includes(A.test) && !recs.includes('eyetest');
  const list = k => { const w = whyFor(k); return w.length ? `<ul class="why">${w.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''; };
  const before = recs.includes('scan') && !recs.includes('eyetest') ? 'The vision scan is not an eye test. Bring a current prescription, or have your eyes tested here first.' : needTest ? 'It has been a while since your last one. Test your eyes first so everything starts from a current prescription.' : '';
  view.innerHTML = `<p class="label" style="--i:0">What I suggest${rest.length ? ' first' : ''}</p><h1 style="--i:1">${esc(top.title)}</h1><p class="lead" style="--i:2">${esc(top.body)}</p>
    <div style="--i:3">${list(recs[0])}</div>
    <div class="actions" style="--i:4"><a class="btn" href="${top.url}">${esc(top.cta)}</a></div>
    ${rest.length || before ? `<section class="block"><div class="rule"></div><h2>Also worth booking</h2>${rest.length ? '<p class="lead">Your answers point to more than one cause. Tell us when you book and we can plan one visit.</p>' : ''}${rest.map(k => `<div class="also"><h3>${esc(SERVICES[k].title)}</h3><p>${esc(SERVICES[k].body)}</p>${list(k)}<a class="link" href="${SERVICES[k].url}">${esc(SERVICES[k].cta)}</a></div>`).join('')}${before ? `<div class="also"><h3>Eye test</h3><p>${before}</p><a class="link" href="${SERVICES.eyetest.url}">Book eye test</a></div>` : ''}</section>` : ''}
    ${['frame', 'new'].includes(A.cat) ? '<section class="block" id="frames" hidden></section>' : ''}
    <section class="block" id="keep"><div class="rule"></div><h2>Send us your answers</h2>${sent ? '<p class="lead" role="status">Sent. We have your answers and will have them ready when you visit.</p>' : `<p class="lead">Optional. We read them before your visit, so you do not have to explain it all twice.</p>
      <form id="plan" novalidate><label class="half" for="first">First name<input id="first" type="text" autocomplete="given-name"></label><label class="half" for="email">Email<input id="email" type="email" autocomplete="email" aria-describedby="msg"></label>
      <label for="phone">Mobile (optional)<input id="phone" type="tel" autocomplete="tel"></label>
      <label class="check" for="news"><input id="news" type="checkbox"><span>Send me occasional news from Lunettes Art Lab. I can unsubscribe at any time.</span></label>
      <p class="msg" id="msg" role="status"></p><button class="btn line2" type="submit">Send my answers</button></form>`}
      <div class="folds"><details><summary>See your answers</summary><dl class="recap">${flow().filter(answered).map(q => `<dt>${esc(q.t)}</dt><dd>${[].concat(A[q.id]).map(k => esc(label(q, k))).join('<br>')}</dd>`).join('')}</dl></details></div></section>
    ${visit(top.cta, top.url)}
    <button class="link again" id="again" type="button">Start again</button>`;
  $('again').onclick = () => { A = {}; sent = false; show(1); }; if ($('plan')) $('plan').onsubmit = send;
  const f = $('frames'); if (f && window.FYF_REC) window.FYF_REC(A, f);   // the theme's frame picker, from products in stock
}

/* ---------- sending: the theme's own contact form, so it arrives in the studio inbox ---------- */
function send(e) {
  e.preventDefault(); const msg = $('msg'), first = $('first').value.trim(), email = $('email').value.trim(), okE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), form = $('fyf-contact');
  $('first').setAttribute('aria-invalid', !first); $('email').setAttribute('aria-invalid', !okE);
  if (!first || !okE) { msg.textContent = first ? 'Check your email address and try again.' : 'Add your first name and try again.'; $(first ? 'email' : 'first').focus(); return; }
  if (!form) { msg.textContent = 'Preview only: nothing was sent.'; return; }
  const set = (n, v) => { const el = form.querySelector(`[name="contact[${n}]"]`); if (el) el.value = v; }, src = new URLSearchParams(location.search);
  const utm = ['source', 'medium', 'campaign', 'content'].filter(k => src.get('utm_' + k)).map(k => k + '=' + src.get('utm_' + k)).join(', ');
  const rec = recommend().map(k => SERVICES[k].title).join(' + ');
  set('name', first); set('email', email); set('phone', $('phone').value.trim()); set('Recommended service', rec); set('Marketing consent', $('news').checked ? 'Yes' : 'No');
  set('body', `Find Your Fit result\nRecommended: ${rec}\nAd source: ${utm || 'direct'}\n\n` + flow().map(q => q.t + ' ' + ([].concat(A[q.id] || []).map(k => label(q, k)).join('; ') || '(no answer)')).join('\n'));
  msg.textContent = 'Sending your answers.'; e.target.querySelector('button').disabled = true;
  try { sessionStorage.setItem('fyf-lunetier', JSON.stringify(A)); } catch (x) { /* the result is only lost on return */ }
  form.requestSubmit ? form.requestSubmit() : form.submit();
}

/* ---------- start, or come back from the contact form ---------- */
const mail = document.querySelector('#fyf-contact [name="contact[email]"]'); if (mail) mail.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));   // wakes Shopify's spam check, as in the first version
let back = null; try { back = JSON.parse(sessionStorage.getItem('fyf-lunetier')); sessionStorage.removeItem('fyf-lunetier'); } catch (e) { /* start fresh */ }
if (back && back.cat) { A = back; sent = !!$('fyf-posted'); show(99, 'first'); setTimeout(() => { if (!sent && $('msg')) $('msg').textContent = 'That did not send. Please try again, or call us on 02 8385 4996.'; if ($('keep')) $('keep').scrollIntoView(); }, 60); }
else show(1, 'first');
}

'use strict';
/* ============================================================================
   The brass lunetier: a guided consultation for Lunettes Art Lab.
   Points, reasons and booking links follow the live /pages/find-your-fit quiz,
   so both send the same person to the same service. Change them in both places.
   ============================================================================ */
{
const SB = 'https://lunettesartgroup.simplybook.net/v2/#book/service/';
// To send plans for real, set this to an endpoint that accepts a JSON POST. Empty = preview, nothing leaves the page.
const PLAN_ENDPOINT = '';

const SERVICES = {
  eyetest: { title: 'Eye test', cta: 'Book eye test', url: SB + '9/', body: 'A full vision test and eye health check with our optometrist. Bulk billed if you are eligible for Medicare.' },
  contact: { title: 'Contact lens fitting', cta: 'Book lens fitting', url: SB + '13/', body: 'Vision, eye health and a precise lens fitting with our optometrist, with trial lenses if you need them.' },
  scan: { title: 'Personalised vision scan', cta: 'Book vision scan', url: SB + '16/', body: 'We measure how your eyes are built and how you move them, then design your lenses around both. It is not an eye test, so bring a current prescription.' },
  fit: { title: 'Signature frame fitting', cta: 'Book a fitting', url: SB + '4/', body: 'We study your nose, ears and face shape, then set each side of the frame so it stays put and your lenses sit where your eyes need them.' },
  fix: { title: 'Repair and nose pads', cta: 'Book a repair', url: SB + '7/', body: 'Custom nose pads, metal and plastic frame repairs, and corrections to how your own frame sits.' },
  lens: { title: 'New lenses, your frame', cta: 'Book new lenses', url: SB + '2/', body: 'We cut and fit new lenses in our own lab. Bring your prescription, or have your eyes tested here.' },
  style: { title: 'Face shape and styling', cta: 'Book a styling', url: SB + '17/', body: 'We read your face shape and proportions, shortlist frames that suit you, and can match a subtle lens tint to your skin tone.' },
  bespoke: { title: 'Bespoke eyewear', cta: 'Book a consultation', url: SB + '3/', body: 'A one-on-one design session with the maker. We handcraft the frame around your face in our Surry Hills studio.' },
  workshop: { title: 'One day eyewear workshop', cta: 'Book the workshop', url: SB + '12/', body: 'Choose your acetate, then cut, file and sand your own frame by hand. No experience needed.' },
};
const ORDER = ['eyetest', 'contact', 'scan', 'fit', 'fix', 'lens', 'style', 'bespoke', 'workshop'];

const NEEDS = {
  new: { label: 'My first pair of glasses', say: 'Your first pair. We take our time over those.', pts: { eyetest: 2, style: 2 }, ask: 'What made you think of glasses?', many: true, o: [
    ['close', 'Reading or close work is getting harder', { eyetest: 2 }, 'Changes in close vision should be measured by an optometrist.'],
    ['far', 'Signs, TV or faces look blurry', { eyetest: 2 }, 'Blurry distance vision should be measured by an optometrist.'],
    ['tired', 'My eyes tire, or I get headaches', { eyetest: 2, scan: 1 }, 'Eye strain and headaches are worth checking with an optometrist first.'],
    ['look', 'I like how they look', { style: 3, eyetest: -2 }, 'A face shape session finds frames that suit you, with or without a prescription.']] },
  fit: { label: 'Glasses that slip, press or hurt', say: 'Ah, fit. That is my favourite problem.', pts: { fit: 2, fix: 1 }, ask: 'Where do you feel it?', many: true, o: [
    ['slide', 'They slide down my nose', { fit: 2 }, 'Glasses that slide usually need the bridge and temple length set to your face.'],
    ['ears', 'They press or hurt behind my ears', { fit: 2 }, 'Pressure behind the ears often means the temple curve does not match your ears.'],
    ['marks', 'They leave red marks on my nose', { fix: 2, fit: 1 }, 'Nose marks point to pads or a bridge carrying too much weight in one spot.'],
    ['cheeks', 'They rest on my cheeks', { fix: 3 }, 'A frame resting on your cheeks sits too low. Custom nose pads lift it clear.'],
    ['tilt', 'One side sits higher', { fit: 2 }, 'A frame that sits higher on one side needs balancing to your face.'],
    ['loosen', 'Adjustments never last', { fit: 3 }, 'Adjustments that do not hold usually mean the frame was set without full facial measurements.']] },
  vision: { label: 'Vision that is not clear or comfortable', say: 'Let us find out what your lenses are getting wrong.', pts: { scan: 2, eyetest: 1 }, ask: 'What do you notice?', many: true, o: [
    ['blur', 'Blurry or doubled vision', { eyetest: 2 }, 'Blur can come from an old prescription, or lenses that are not centred on your eyes.'],
    ['strain', 'Tired eyes after screens', { scan: 2 }, 'Screen fatigue can come from lenses that do not match how your eyes move.'],
    ['narrow', 'The reading area feels narrow', { scan: 3 }, 'A narrow reading zone can be widened when the lens is designed around your eye movement.'],
    ['switch', 'Changing from near to far is hard', { scan: 2 }, 'Tiring when you switch distances points to how your eyes move between near and far.'],
    ['night', 'Glare or halos when I drive at night', { scan: 3 }, 'Glare at night relates to pupil size in low light, which the biometric scan measures.'],
    ['sharp', 'Sharp at the eye test, not in real life', { scan: 3 }, 'Sharp in the test room but not in daily life suggests lenses made from the prescription alone.']] },
  contact: { label: 'Contact lenses', say: 'Contact lenses. Our optometrist looks after those.', pts: { contact: 4 }, ask: 'Which sounds like you?', o: [
    ['clfirst', 'I would like to try them for the first time', { contact: 2 }, 'First-time wearers need a fitting and trial lenses.'],
    ['cldue', 'I wear them and I am due for a check', { contact: 2 }, 'Regular checks keep your lenses and eyes healthy.'],
    ['cldry', 'Mine feel dry or uncomfortable', { contact: 2 }, 'Dryness often comes from the lens type or fit, which we can change.'],
    ['clmulti', 'I need multifocal or myopia control lenses', { contact: 2 }, 'Multifocal and myopia control lenses need a precise fitting.']] },
  frame: { label: 'Frames that suit my face', say: 'Good. Hold still while I study your face.', pts: { style: 3 }, ask: 'What makes choosing hard?', many: true, o: [
    ['noright', 'Nothing ever looks right on me', { style: 2 }, 'Frames look right when they follow your face shape and proportions.'],
    ['size', 'Frames are too wide, narrow or big', { style: 2 }, 'Frame size should be chosen from your face measurements.'],
    ['shape', 'I cannot decide on shape or colour', { style: 2 }, 'Shape and colour are easier to choose after we study your face shape.'],
    ['tint', 'I want a lens tint for my skin tone', { style: 3 }, 'A subtle lens tint can be matched to your skin tone.'],
    ['sitlow', 'Frames sit low on my cheeks', { fix: 2 }, 'Frames that sit low on the cheeks can be lifted with custom nose pads.']] },
  fix: { label: 'A repair, or new lenses', say: 'Bring it over. I like old frames.', pts: {}, ask: 'What needs attention?', many: true, o: [
    ['scratch', 'The lenses are scratched', { lens: 4 }, 'Scratched lenses can be replaced while you keep the frame you love.'],
    ['rx', 'My prescription has changed', { lens: 4, eyetest: 1 }, 'Your existing frame can take new prescription lenses.'],
    ['broken', 'A hinge, temple or bridge is broken', { fix: 4 }, 'Broken or loose metal and plastic frames can usually be repaired.'],
    ['bent', 'The frame is bent', { fix: 3, fit: 1 }, 'A bent frame needs restoring and refitting so it sits straight again.']] },
  make: { label: 'Something made by hand', say: 'Now you are speaking my language.', pts: {}, ask: 'Who picks up the saw?', o: [
    ['bespoke', 'You do. Make a pair for my face', { bespoke: 5 }, 'You want a frame that exists only for your face.'],
    ['workshop', 'I do. I want to make my own', { workshop: 5 }, 'You want to design and make your own frame by hand.'],
    ['gift', 'Someone I love. It is a gift', { workshop: 4 }, 'The one day workshop makes a gift they can wear.']] },
  eye: { label: 'An eye test', say: 'Good idea. Everything starts from a clear prescription.', pts: { eyetest: 4 }, ask: 'What brings you in?', many: true, o: [
    ['changed', 'My vision has changed', { eyetest: 2 }, 'A change in vision should be checked by an optometrist.'],
    ['due', 'I am due for a check', { eyetest: 2 }, 'Regular tests keep your prescription and eye health up to date.'],
    ['ache', 'Headaches or eye strain', { eyetest: 2, scan: 1 }, 'Headaches and eye strain are worth checking with an optometrist first.'],
    ['newrx', 'I need a prescription', { eyetest: 2 }, 'New glasses start from an up-to-date prescription.'],
    ['first', 'I have never had a full eye test', { eyetest: 2 }, 'A first full test gives you a baseline for your eye health.']] },
};
const SHAPES = [['round', 'Round', 'Round it is. A steady hand for this one.'], ['panto', 'Panto', 'Panto. Round below, flatter at the brow.'], ['square', 'Square', 'Square. Clean lines, nowhere to hide.'], ['cat', 'Cat eye', 'Cat eye. Mind the corners.']];
const SHEETS = [['tortoise', 'Tortoiseshell', 'Tortoiseshell. No two pairs come out the same.'], ['amber', 'Amber', 'Amber. It glows by the window.'], ['green', 'Bottle green', 'Bottle green. Bold, and I approve.'], ['navy', 'Navy', 'Navy. It goes with my apron.']];
const TESTS = [['recent', 'Within the last 2 years', 'Good. We can work from that.'], ['old', 'More than 2 years ago', 'Then we should look at that first.'], ['never', 'I cannot remember', 'That usually means it is time.']];

/* ---------- state ---------- */
let A = {}, cur = 0, auto = 0, sayT = 0, typeT = 0, outT = 0;
const $ = id => document.getElementById(id), view = $('view'), bubble = $('bubble');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STEPS = [
  { id: 'intro', say: 'Hello. Tell me what bothers you, and I will draft a pair while we talk.' },
  { id: 'need', title: 'What would you like to solve?', say: 'Fresh card, sharp pencil. What brings you to the bench?', two: true, opts: () => Object.entries(NEEDS).map(([k, n]) => [k, n.label, n.say]) },
  { id: 'detail', title: () => NEEDS[A.need].ask, hint: () => NEEDS[A.need].many ? 'Choose all that apply.' : '', say: 'Tell me more. I am measuring.', many: () => NEEDS[A.need].many, two: true, opts: () => NEEDS[A.need].o.map(o => [o[0], o[1], '']) },
  { id: 'shape', title: 'Which shape would you try on first?', hint: 'Go with your first thought. This is only a sketch.', say: 'Now the fun part. Pick a shape and I will draw it.', two: true, pick: 'shape', hold: 2300, opts: () => SHAPES },
  { id: 'tex', title: 'Choose your acetate', hint: 'We cut handmade frames from sheets like these.', say: 'Four sheets on the rail. Which one shall I cut?', two: true, pick: 'sheet', hold: 2500, opts: () => SHEETS },
  { id: 'test', title: 'When was your last eye test?', say: 'It only needs lenses now. When did you last have your eyes tested?', hold: 1900, opts: () => TESTS },
  { id: 'result' },
];
const LAST = STEPS.length - 1, val = v => typeof v === 'function' ? v() : v;

/* ---------- recommendation: same points as the live quiz ---------- */
const picked = () => [].concat(A.detail || []);
const details = () => NEEDS[A.need].o.filter(o => picked().includes(o[0]));
function recommend() {
  const s = Object.fromEntries(ORDER.map(k => [k, 0])), add = p => { for (const k in p) s[k] += p[k]; };
  add(NEEDS[A.need].pts); details().forEach(o => add(o[2]));
  const testCounts = ['vision', 'frame', 'make'].includes(A.need) || A.need === 'fix' && picked().some(k => k === 'rx' || k === 'scratch');
  if (testCounts && A.test !== 'recent') s.eyetest += 2;
  const ranked = ORDER.slice().sort((a, b) => s[b] - s[a] || ORDER.indexOf(a) - ORDER.indexOf(b)), top = s[ranked[0]];
  return ranked.filter((k, n) => !n || s[k] >= 2 && s[k] >= top * .3).slice(0, 3);
}

/* ---------- his voice ---------- */
function say(text) {
  clearInterval(typeT); if (!text) return; $('ghost').textContent = text; $('live').textContent = ''; bubble.classList.remove('hide'); let i = Stage.CALM ? text.length - 1 : 0;
  typeT = setInterval(() => { i++; $('live').textContent = text.slice(0, i); Stage.talk(/[aeiou]/i.test(text[i - 1]) ? 1 : .35); if (i >= text.length) { clearInterval(typeT); Stage.talk(0); } }, 28);
}

/* ---------- moving between steps ---------- */
function reach(i) { for (let k = 1; k < i; k++) { const a = A[STEPS[k].id]; if (!a || !a.length) return k; } return i; }   // never past an unanswered question
function show(i, mode) {
  clearTimeout(auto); clearTimeout(sayT); clearTimeout(outT); cur = reach(Math.max(0, Math.min(LAST, i))); const s = STEPS[cur];
  try { history[mode === 'first' ? 'replaceState' : 'pushState']({ step: cur }, ''); } catch (e) { /* history is optional */ }
  paint(s, mode === 'first');
}
function paint(s, quick) {
  view.classList.add('out'); Stage.look(false);
  Stage.set({ step: cur ? cur - 1 : 0, wear: s.id === 'result', ...(A.shape && { shape: A.shape }), tex: cur >= 4 ? A.tex || null : null });
  outT = setTimeout(() => {
    view.classList.remove('out'); s.id === 'intro' ? intro() : s.id === 'result' ? result() : question(s);
    $('bar').hidden = s.id === 'intro' || s.id === 'result'; $('count').textContent = `${cur} of ${LAST - 1}`;
    $('ticks').innerHTML = Array.from({ length: 26 }, (_, k) => `<li class="${k % 5 ? '' : 'big'} ${k <= cur * 5 ? 'on' : ''}"></li>`).join('');
    $('panel').scrollTop = 0; if (!quick) { scrollTo({ top: 0, behavior: Stage.CALM ? 'auto' : 'smooth' }); const h = view.querySelector('h1,h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }, quick ? 0 : 200);
  sayT = setTimeout(() => { say(s.id === 'result' ? 'There. Yours looks rather good on me. Now, here is what I suggest.' : s.say); if (s.id === 'intro') Stage.wave(); if (s.id === 'result') Stage.joy(2.4); }, quick ? 700 : s.id === 'result' ? 1500 : 350);
}
addEventListener('popstate', e => { clearTimeout(auto); clearTimeout(sayT); clearTimeout(outT); cur = reach(e.state && e.state.step || 0); paint(STEPS[cur]); });
$('back').addEventListener('click', () => show(cur - 1));

function intro() {
  view.innerHTML = `<p class="label" style="--i:0">Optometrist and handmade eyewear, Surry Hills</p><h1 style="--i:1">What do your eyes need?</h1>
    <p class="lead" style="--i:2">Answer five short questions while our brass lunetier drafts a pair at the bench. You will leave with a sketch and the right service to book.</p>
    <div class="actions" style="--i:3"><button class="btn" id="go" type="button">Take a seat</button><a class="btn line2" href="https://lunettesartgroup.simplybook.net/v2/">Book now</a></div>
    <p class="cap" style="--i:4">About a minute. No sign-up to see your result.</p>`;
  $('go').onclick = () => { A = {}; show(1); };
}
function question(s) {
  const many = val(s.many), opts = s.opts(), title = val(s.title), hint = val(s.hint), on = k => many ? (A[s.id] || []).includes(k) : A[s.id] === k;
  const art = { shape: k => `<svg viewBox="-135 -68 270 130" aria-hidden="true"><path d="${Stage.iconPath(k)}"/></svg>`, sheet: k => `<span class="sheet" style="background-image:url(${Stage.swatch(k)})"></span>` }[s.pick] || (() => '');
  view.innerHTML = `<div class="rule"></div><h2 style="--i:1">${esc(title)}</h2>${hint ? `<p class="lead" style="--i:2">${esc(hint)}</p>` : ''}
    <div class="opts ${s.two ? 'two' : ''} ${many ? 'many' : ''} ${s.pick ? 'pick' : ''} ${s.pick === 'sheet' ? 'sheets' : ''}" role="group" aria-label="${esc(title)}" style="--i:3">${opts.map(([k, l]) => `<button type="button" class="opt" data-k="${k}" aria-pressed="${!!on(k)}">${art(k)}${esc(l)}<i aria-hidden="true"></i></button>`).join('')}</div>
    ${many ? `<div class="actions" style="--i:4"><button class="btn" id="next" type="button" ${(A[s.id] || []).length ? '' : 'disabled'}>Continue</button></div>` : ''}`;
  const box = view.querySelector('.opts'); box.onpointerenter = () => Stage.look(true); box.onpointerleave = () => Stage.look(false);
  box.onclick = e => {
    const b = e.target.closest('.opt'); if (!b) return; const k = b.dataset.k, line = opts.find(o => o[0] === k)[2]; Stage.nod();
    if (many) { const a = A[s.id] || []; A[s.id] = a.includes(k) ? a.filter(x => x !== k) : [...a, k]; b.setAttribute('aria-pressed', A[s.id].includes(k)); $('next').disabled = !A[s.id].length; return; }
    if (s.id === 'need' && A.need !== k) delete A.detail;
    A[s.id] = k; box.querySelectorAll('.opt').forEach(x => x.setAttribute('aria-pressed', x === b)); say(line); Stage.look(false);
    if (s.pick === 'shape') Stage.set({ shape: k, step: 3 }); if (s.pick === 'sheet') Stage.set({ tex: k, step: 4 }); if (s.id === 'test') Stage.set({ step: 5 });
    if (s.pick) Stage.joy(.9);
    if (innerWidth < 860) scrollTo({ top: 0, behavior: Stage.CALM ? 'auto' : 'smooth' });
    clearTimeout(auto); auto = setTimeout(() => show(cur + 1), Stage.CALM ? 600 : s.hold || 1300);
  };
  if (many) $('next').onclick = () => show(cur + 1);
}

/* ---------- the result ---------- */
const name = (list, k) => (list.find(x => x[0] === k) || [])[1];
function result() {
  const recs = recommend(), top = SERVICES[recs[0]], rest = recs.slice(1), why = details().filter(o => recs.some(k => o[2][k] > 0)).map(o => o[3]).slice(0, 3);
  const testNote = A.test !== 'recent' && !recs.includes('eyetest') && !recs.includes('contact');
  view.innerHTML = `<p class="label" style="--i:0">What I suggest</p><h1 style="--i:1">${esc(top.title)}</h1><p class="lead" style="--i:2">${esc(top.body)}</p>
    <ul class="why" style="--i:3">${why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
    <div class="actions" style="--i:4"><a class="btn" href="${top.url}">${esc(top.cta)}</a></div>
    <div class="quick" style="--i:5"><p class="label">Your bench sketch</p><p><strong>${esc(name(SHAPES, A.shape))}, in ${esc(name(SHEETS, A.tex).toLowerCase())}.</strong> Mention it when you visit and we can start from there. The sketch is an idea, not an order.</p></div>
    ${rest.length || testNote ? `<section class="block"><div class="rule"></div><h2>Also worth booking</h2>${rest.map(k => `<div class="also"><h3>${esc(SERVICES[k].title)}</h3><p>${esc(SERVICES[k].body)}</p><a class="link" href="${SERVICES[k].url}">${esc(SERVICES[k].cta)}</a></div>`).join('')}${testNote ? `<div class="also"><h3>Eye test</h3><p>It has been a while since your last one. Test your eyes first so everything starts from a current prescription.</p><a class="link" href="${SERVICES.eyetest.url}">Book eye test</a></div>` : ''}</section>` : ''}
    <section class="block"><div class="rule"></div><h2>Keep your plan</h2><p class="lead">We will email your suggestion and your sketch so you have both when you book.</p>
      <form id="plan" novalidate><label class="half" for="first">First name<input id="first" type="text" autocomplete="given-name"></label><label class="half" for="email">Email<input id="email" type="email" autocomplete="email" aria-describedby="msg"></label>
      <label class="check" for="news"><input id="news" type="checkbox"><span>Send me occasional news from Lunettes Art Lab. I can unsubscribe at any time.</span></label>
      <p class="msg" id="msg" role="status"></p><button class="btn line2" type="submit">Email my plan</button></form></section>
    <section class="book"><p class="label">Visit the studio</p><h2>Come and sit at the bench</h2><p>Eye tests, our own lens lab and hand fitting, all in one place. Trained in France by MOF lunetiers.</p>
      <a class="btn gold" href="${top.url}">${esc(top.cta)}</a><p>249 Riley Street, Surry Hills NSW 2010</p><p class="cap">Monday to Friday 10am to 6pm. Saturday and Sunday 10am to 4pm.</p></section>
    <button class="link again" id="again" type="button">Start again</button>`;
  $('again').onclick = () => show(0); $('plan').onsubmit = send;
}
async function send(e) {
  e.preventDefault(); const em = $('email'), msg = $('msg'), email = em.value.trim(), btn = e.target.querySelector('button'), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email); em.setAttribute('aria-invalid', !ok);
  if (!ok) { msg.textContent = 'Check your email address and try again.'; em.focus(); return; }
  if (!PLAN_ENDPOINT) { msg.textContent = 'Preview only: nothing was sent. Email is not connected yet.'; return; }
  btn.disabled = true; msg.textContent = 'Sending your plan.';
  try {
    const r = await fetch(PLAN_ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ first: $('first').value.trim(), email, news: $('news').checked, need: A.need, detail: picked(), shape: A.shape, acetate: A.tex, lastTest: A.test, recommended: recommend() }) });
    if (!r.ok) throw new Error(r.status); msg.textContent = 'Sent. Check your inbox in a few minutes.'; say('Your plan is in the post. See you at the bench.'); Stage.joy();
  } catch (x) { btn.disabled = false; msg.textContent = 'That did not send. Please try again, or call us on 02 8385 4996.'; }
}

// keep someone's place when a new version of the page loads
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ A, cur }));
const boot = d => { if (d && d.A) A = d.A; show(d && d.cur || 0, 'first'); };
hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
}

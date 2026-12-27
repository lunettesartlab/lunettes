"""Build the new bespoke page body from the backup of the live body."""
B='https://cdn.shopify.com/s/files/1/0568/4638/5303/files/'
b=open('page-body-backup-2026-12-27.html',encoding='utf-8').read()
def img(f,w,h,alt,extra='loading="lazy"',sizes='(max-width: 699px) 45vw, 340px'):
    u=B+f+'&amp;width='
    return (f'<img src="{u}800" srcset="{u}400 400w, {u}800 800w, {u}1200 1200w" sizes="{sizes}" width="{w}" height="{h}" alt="{alt}" {extra} decoding="async">')
def swap(s,start,end,new):
    assert s.count(start)==1,start
    i=s.index(start); j=s.index(end,i); return s[:i]+new+s[j:]
b=b.replace('<div id="bespoke-service" ','<div id="bespoke-service" class="lal-bsp" ',1)
hero=f'''<section id="bespoke-design" class="bsp-hero"><figure>{img('lal-bespoke-finished-frame.png?v=1795921256',1080,1350,'Tortoiseshell sunglasses with amber lenses, handmade in Surry Hills','fetchpriority="high"','(max-width: 699px) 90vw, 370px')}</figure>
<div>
<h2>Custom glasses, made for your face</h2>
<p>If frames usually sit too wide, slide down or never quite look right, we start with what doesn’t work. Then we design and handcraft custom made glasses around your measurements, your style and how you’ll wear them.</p>
<div class="bsp-btns"><a class="is-fill" href="https://lunettesartgroup.simplybook.net/v2/book/service/3/">Book a consultation</a><a class="is-line" href="#bespoke-options">Compare options</a></div>
</div></section>
<section class="bsp-qa"><h2>Quick answer</h2>
<p>Our bespoke service designs and handcrafts a frame around your measurements in our Surry Hills workshop. It suits people whose frames sit too wide, slide down or never come in their size. Prices run from A$999 to A$2,800. Allow 1 to 2 weeks for design, then 3 to 6 weeks to make the frame after your mock-up fitting.</p></section>
'''
b=swap(b,'<section id="bespoke-design"','<section id="why-bespoke"',hero)
def det(q,a): return f'<details><summary>{q}</summary><p>{a}</p></details>'
def fig(i,c): return f'<figure>{i}<figcaption>{c}</figcaption></figure>'
mats=f'''<h2 id="bespoke-materials-title" style="margin:0 0 12px;line-height:1.35;">Two raw materials of your eyewear</h2>
<div id="material-acetate" class="bsp-mat">
<div class="bsp-pics">{fig(img('lal-bespoke-acetate-material.jpg?v=1795925129',2048,707,'Close-up of an amber tortoiseshell acetate sheet'),'Tortoiseshell acetate, close up')}{fig(img('lal-oda-workshop-2026-plum-bright.jpg?v=1798025664',1600,1200,'Plum marbled acetate frame standing behind the sheet it was cut from'),'A workshop frame and the sheet it came from')}</div>
<h3>Acetate</h3>
<p><strong>Acetate is a plant-based plastic, usually made from cotton fibre or wood pulp.</strong> We cut your frame from a solid sheet, so the colour and pattern run all the way through. It gives you the widest choice of colours.</p>
{det('Colour and pattern','Choose tortoiseshell, marbled, layered or plain sheets. Hold a tortoiseshell sheet up to the light and you can see the pattern has depth. We can also laminate fabric, dried flowers or pet fur into clear acetate.')}{det('Sheet thickness','Choose from 4 mm acetate (001–063), bespoke acetate in 4 mm or 6 mm (300–349), or special laminate acetate from 4 to 10 mm thick. We’ll confirm which sheets and thicknesses suit your frame design.')}{det('Fit and adjustment','Acetate softens with gentle heat and holds its new shape as it cools. We use that to fit the frame to your nose and ears, and to adjust it again later. Please don’t heat it at home, because too much heat can warp the frame or damage the lenses.')}{det('Everyday care','Wash it in lukewarm water with a drop of mild soap, then dry it with a soft cloth. Keep it out of hot cars and away from hairspray and alcohol wipes. If the surface goes dull, we can buff out light scratches and bring back the shine.')}
</div>
<div id="material-horn" class="bsp-mat">
<div class="bsp-pics">{fig(img('lal-bespoke-buffalo-horn-material.jpg?v=1795925125',2048,707,'Close-up of golden buffalo horn with dark natural streaks'),'Golden buffalo horn, close up')}{fig(img('Horn_Eyewear.jpg?v=1631068005',1080,1350,'Two dark buffalo horn plates with temples, bridges and nose pads laid out between them','class="is-top" loading="lazy"'),'Horn plates with temples, bridges and nose pads')}</div>
<h3>Buffalo horn</h3>
<p><strong>Horn is a natural material, mostly keratin, the same protein as your hair and nails.</strong> The colour and grain grew that way, so no two frames match. It feels smooth and warms to your skin as you wear it.</p>
{det('Colour and grain','Plates range from milky blonde and caramel through to brown and black. Some have pale streaks or two colours in one plate. We’ll show you plates at your consultation, because each one is different.')}{det('Ways to wear it','Choose a horn front with titanium temples (Tier 4, A$2,300), or a frame with both the front and temples in horn (Tier 5, A$2,800).')}{det('Fit and adjustment','Horn doesn’t bend with heat as easily as acetate, and it can crack if it’s forced. That’s why we settle the fit on your mock-up before we cut the horn. Bring it to us for any later adjustment.')}{det('Everyday care','Wipe it with a soft, dry cloth. Don’t soak it, put it in an ultrasonic cleaner or leave it somewhere hot. Horn can dry out over time. If it starts to look dull or feel rough, bring it in and we’ll check it.')}
</div>
<div class="bsp-compare">
<h3>Acetate or horn?</h3>
<table><thead><tr><th scope="col">Feature</th><th scope="col">Acetate</th><th scope="col">Buffalo horn</th></tr></thead><tbody>
<tr><th scope="row">Best for</th><td>Colour, pattern and personal inlays</td><td>A natural grain that no one else has</td></tr>
<tr><th scope="row">Adjusting</th><td>Reshapes with gentle heat</td><td>Small, careful changes in our workshop</td></tr>
<tr><th scope="row">Cleaning</th><td>Mild soap and water</td><td>Soft, dry cloth</td></tr>
<tr><th scope="row">Frame price</th><td>A$999 to A$1,500</td><td>A$2,300 to A$2,800</td></tr>
</tbody></table>
<p style="margin:16px 0 0;">Not sure yet? <a href="#bespoke-swatches">See all the colours</a> or handle both at your consultation.</p>
</div>
'''
b=swap(b,'<h2 id="bespoke-materials-title"','<div style="margin-top:12px;padding:18px;border:1px solid #dfcfae;',mats)
b=b.replace('<div style="margin-top:12px;padding:18px;border:1px solid #dfcfae;','<div style="margin-top:32px;padding:18px;border:1px solid #dfcfae;',1)
assert '—' not in hero+mats
open('page-body.html','w',encoding='utf-8').write(b)

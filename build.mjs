// Denedim statik site üretici: Supabase'den katalogu çeker, her sorun için ayrı HTML sayfası üretir.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import legalPages, { GUNCELLEME } from './src/legal.mjs';

const SB_URL = process.env.SB_URL || 'https://pudvhutasugdkwsklnlc.supabase.co';
const SB_KEY = process.env.SB_KEY || 'sb_publishable_GFP_fz5EM1spzcPwJuTBHg_oaUTP0S4';
const SITE = (process.env.SITE_URL || 'https://can-art99.github.io/denedim').replace(/\/$/, '');
const BASE = new URL(SITE + '/').pathname; // örn. /denedim/
const OUT = 'dist';
const CONTACT = process.env.CONTACT || 'denedimapp@gmail.com';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const js = o => JSON.stringify(o).replace(/</g, '\\u003c');
const ic = id => `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;
const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);

async function rest(q) {
  const r = await fetch(`${SB_URL}/rest/v1/${q}`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
  if (!r.ok) throw new Error(`${q}: ${r.status} ${await r.text()}`);
  return r.json();
}

async function catalog() {
  try {
    const [cats, probs, meths] = await Promise.all([
      rest('dn_categories?select=id,slug,name,icon&order=sort'),
      rest('dn_problems?select=id,category_id,slug,title&order=sort'),
      rest('dn_methods?select=id,problem_id,name,icon&order=sort,id'),
    ]);
    return cats.map(c => ({ ...c, problems: probs.filter(p => p.category_id === c.id).map(p => ({ ...p, methods: meths.filter(m => m.problem_id === p.id) })) }));
  } catch (e) {
    if (!process.env.ALLOW_FALLBACK) throw e;
    console.warn('Supabase okunamadı, yerel önizleme verisi kullanılıyor:', e.message);
    const C = JSON.parse(fs.readFileSync('catalog.json', 'utf8'));
    const slug = s => s.toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    let pid = 0, mid = 0;
    return C.map(([name, icon, ps], i) => ({ id: i + 1, slug: slug(name), name, icon, problems: ps.map(([title, ms]) => ({ id: ++pid, slug: slug(title), title, methods: ms.map(([n, k]) => ({ id: ++mid, name: n, icon: k })) })) }));
  }
}

const cats = await catalog();
const icons = fs.readFileSync('src/icons.svg', 'utf8').replace('</svg>',
  ' <symbol id="user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.5-4 4.5-6 8-6s6.5 2 8 6"/></symbol>\n</svg>');
const css = fs.readFileSync('src/style.css', 'utf8');
const app = fs.readFileSync('src/app.js', 'utf8');
const V = hash(css + app);
const IDX = cats.flatMap(c => c.problems.map(p => ({ t: p.title, s: p.slug, c: c.name, m: p.methods.map(m => m.name) })));

const VB = [['y', 'up', 'Yaradı'], ['b', 'mid', 'Biraz'], ['n', 'down', 'Yaramadı']];
const legend = `<div class="legend">${VB.map(([c, i, l]) => `<span class="${c}">${ic(i)}${l}</span>`).join('')}</div>`;

function shell({ title, desc, path: p, body, cat, chips, hero, pb, noindex, plain }) {
  const url = SITE + '/' + p;
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:locale" content="tr_TR">
<meta name="theme-color" content="#0f4c4f">
<link rel="icon" href="${BASE}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${BASE}assets/apple-touch-icon.png">
<link rel="manifest" href="${BASE}manifest.webmanifest">
<meta name="apple-mobile-web-app-title" content="Denedim"><meta name="application-name" content="Denedim">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta property="og:image" content="${SITE}/assets/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${BASE}fonts/plus-jakarta-sans-latin-ext-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${BASE}assets/fonts.css?v=1">
<link rel="stylesheet" href="${BASE}assets/style.css?v=${V}">
</head>
<body class="${process.env.HDR || 'v1'}">
${icons}
${plain ? `<header class="ph"><div class="wrap"><a class="logo" href="${BASE}" aria-label="denedim ana sayfa"><img src="${BASE}assets/favicon.svg" alt="" width="28" height="28"><span class="wm">denedim<b>.</b></span></a><a class="back" href="${BASE}" id="back">${ic('close')}<span>Kapat</span></a></div></header>
` : `<div class="top"><div class="wrap">
 <div class="bar1" id="bar1"><a class="logo" href="${BASE}" aria-label="denedim ana sayfa"><img src="${BASE}assets/mark.svg" alt="" width="30" height="30"><span class="wm">denedim<b>.</b></span></a>
  <label class="sbox">${ic('search')}<input id="q" type="search" placeholder="Derdini ara…" aria-label="Sorun ara" autocomplete="off"><button class="sx" id="sx" type="button" aria-label="Aramayı kapat">${ic('close')}</button><div class="sres" id="sres" hidden></div></label>
  <button class="hb sbtn" id="sbtn" type="button" aria-label="Ara">${ic('search')}</button>
  <a class="hb" id="trk" href="${BASE}takibim/" aria-label="Takibim">${ic('clock')}<span class="t">Takibim</span></a>
  <button class="hb" id="acct" type="button" aria-label="Hesap">${ic('user')}</button></div>
 ${hero || ''}
 <nav class="cats" aria-label="Kategoriler">${cats.map(c => `<a class="cat" href="${BASE}#${c.slug}"${cat === c.id ? ' aria-current="true"' : ''}>${ic(c.icon)}${esc(c.name)}</a>`).join('')}</nav>
 ${chips ? `<nav class="chips" aria-label="Sorunlar">${chips}</nav>` : '<div style="height:12px"></div>'}
</div></div>
`}<div class="wrap"><main id="main">${body}</main>
<p class="warn">Buradakiler kullanıcı deneyimidir; tıbbi, veteriner ya da teknik tavsiye değildir. Sağlık şikâyetin sürüyor veya ağırlaşıyorsa doktora başvur, acil durumda 112'yi ara.</p>
<footer class="foot"><a href="${BASE}kullanim-sartlari/">Kullanım Şartları</a><a href="${BASE}kvkk/">KVKK Aydınlatma</a><a href="${BASE}acik-riza/">Açık Rıza</a><a href="${BASE}gizlilik/">Gizlilik ve Çerezler</a><a href="${BASE}iletisim/">İletişim</a><span>© ${new Date().getFullYear()} Denedim</span></footer></div>
<div id="sheet"></div>
<script>window.DN=${js({ url: SB_URL, key: SB_KEY, base: BASE })};window.IDX=${js(IDX)};${pb ? `window.PB=${js(pb)};` : ''}</script>
<script src="${BASE}assets/supabase.js?v=2.49.4"></script>
<script src="${BASE}assets/app.js?v=${V}"></script>
</body>
</html>`;
}

function write(rel, html) {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/style.css'), css);
fs.copyFileSync('src/fonts.css', path.join(OUT, 'assets/fonts.css'));
fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true });
for (const f of fs.readdirSync('src/fonts')) fs.copyFileSync(path.join('src/fonts', f), path.join(OUT, 'fonts', f));
fs.writeFileSync(path.join(OUT, 'assets/app.js'), app);
fs.copyFileSync('src/vendor/supabase.js', path.join(OUT, 'assets/supabase.js'));
fs.copyFileSync('src/sw.js', path.join(OUT, 'sw.js'));
for (const f of fs.readdirSync('src/brand')) fs.copyFileSync(path.join('src/brand', f), path.join(OUT, 'assets', f));
fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify({
  name: 'Denedim', short_name: 'Denedim', description: 'Ne denedin, işe yaradı mı? Gerçek insanların gerçek deneyimleri.',
  lang: 'tr', start_url: BASE, scope: BASE, display: 'standalone', background_color: '#0f4c4f', theme_color: '#0f4c4f',
  icons: [
    { src: BASE + 'assets/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: BASE + 'assets/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: BASE + 'assets/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2));
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

// Ana sayfa
const total = cats.reduce((a, c) => a + c.problems.length, 0);
write('index.html', shell({
  title: 'Denedim — Ne iyi geldi? Gerçek insanların gerçek deneyimleri',
  desc: 'Boyun tutulmasından tıkanık lavaboya, günlük dertlerde insanların denediği yöntemler ve gerçekten işe yarayıp yaramadığı. Sen de denediğini oyla.',
  path: '',
  hero: `<div class="hero"><h1>Ne denedin, işe yaradı mı?</h1><p>${total} dertte insanların gerçekten denediği yöntemler. Oyla, takip et, başkalarına yol göster.</p></div>`,
  body: cats.map(c => `<section class="cs" data-c="${c.slug}"><h2 class="sect">${ic(c.icon)}${esc(c.name)}</h2>
<div class="grid">${c.problems.map(p => `<a class="pc" href="${BASE}${p.slug}/"><span class="ic">${ic(p.methods[0]?.icon || c.icon)}</span><span>${esc(p.title)}<small>${p.methods.length} yöntem</small></span></a>`).join('')}</div></section>`).join(''),
}));

// Sorun sayfaları
for (const c of cats) for (const p of c.problems) {
  const names = p.methods.map(m => m.name);
  const rows = p.methods.map(m => `<div class="opt"><div class="ic">${ic(m.icon)}</div><div><p class="nm">${esc(m.name)}</p></div>
<div class="vb">${VB.map(([v, i, l]) => `<button type="button" data-v="${v}" aria-label="${esc(m.name)}: ${l}" disabled>${ic(i)}</button>`).join('')}</div></div>`).join('');
  write(`${p.slug}/index.html`, shell({
    title: `${p.title} için ne iyi gelir? Gerçek deneyimler — Denedim`,
    desc: `${names.slice(0, 4).join(', ')}… ${p.title} için hangisi gerçekten işe yaradı? İnsanların deneyimlerine bak, kendi deneyimini paylaş.`,
    path: `${p.slug}/`, cat: c.id,
    chips: c.problems.map(q => `<a class="chip" href="${BASE}${q.slug}/"${q.id === p.id ? ' aria-current="page"' : ''}>${esc(q.title)}</a>`).join(''),
    pb: { id: p.id, title: p.title, methods: p.methods, health: c.slug === 'saglik' },
    body: `<div class="head"><div><h1 class="t">${esc(p.title)}</h1><p class="meta"><a href="${BASE}#${c.slug}">${esc(c.name)}</a> · <span id="pmeta">${p.methods.length} yöntem</span></p></div>${legend}</div>
<div id="tip"><p class="tip">Denediklerini oyla. Yeni deneyeceksen <b>Şimdi deniyorum</b> de, ertesi gün sana soralım.</p></div>
<div class="list" id="list">${rows}</div>
<div class="dock" id="dock"><p>Yükleniyor…</p></div>
<div class="sec"><div><h2>Listede olmayan bir şey mi denedin?</h2>
 <form class="add" id="addf"><input class="f" id="addi" maxlength="40" placeholder="Örn: Zencefil çayı" aria-label="Yeni yöntem öner"><button class="btn" type="submit">${ic('plus')}Öner</button></form>
 <div id="sugg"></div>
 <h2 style="margin-top:22px">Not bırak</h2>
 <form id="notef"><textarea id="notei" maxlength="280" placeholder="Ne yaptın, ne kadar sürede sonuç aldın?" aria-label="Not"></textarea><p style="margin:8px 0 0"><button class="btn" type="submit">Paylaş</button></p></form></div>
<div><h2>Kısa notlar</h2><div id="notes"><p class="muted">Yükleniyor…</p></div></div></div>
<p class="muted" style="margin-top:28px">${esc(p.title)} için insanların en çok denediği yöntemler: ${esc(names.join(', '))}. Sonuçlar gerçek kullanıcı oylarına göre sıralanır; ertesi gün "işe yaradı mı?" sorusuna verilen cevaplar <b>takipli</b> olarak ayrıca gösterilir.</p>`,
  }));
}

// Takibim
write('takibim/index.html', shell({
  title: 'Takibim — Denedim', desc: 'Denemeye başladığın yöntemler ve sonuçları.', path: 'takibim/', noindex: true,
  body: `<div class="head"><div><h1 class="t">Takibim</h1><p class="meta">Denemeye başladığın yöntemleri ertesi gün, sonuç belliyken soruyoruz. Bu cevaplar <b>takipli</b> sayılır ve daha güvenilirdir.</p></div></div><div id="trk-page"><p class="muted">Yükleniyor…</p></div>`,
}));

// Yasal sayfalar
const LEGAL = legalPages({ CONTACT, BASE });
for (const L of LEGAL) write(`${L.slug}/index.html`, shell({
  title: `${L.title} — Denedim`, desc: L.desc, path: `${L.slug}/`,
  plain: true,
  body: `<article class="prose"><h1 class="t">${esc(L.title)}</h1>${L.html}<p class="muted">Son güncelleme: ${GUNCELLEME}</p></article>`,
}));

// 404, sitemap, robots
write('404.html', shell({ title: 'Sayfa bulunamadı — Denedim', desc: 'Sayfa bulunamadı.', path: '404.html', noindex: true,
  body: `<div class="emp"><h1 class="t">Bu sayfa yok</h1><p>Aradığın derdi yukarıdaki arama kutusuna yazabilirsin.</p><p><a class="btn" href="${BASE}">Ana sayfa</a></p></div>` }));
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...cats.flatMap(c => c.problems.map(p => p.slug + '/')), ...LEGAL.map(l => l.slug + '/')].map(u => `<url><loc>${SITE}/${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`Bitti: ${cats.length} kategori, ${total} sorun → ${OUT}/ (base ${BASE})`);

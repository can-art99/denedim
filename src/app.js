(() => {
const { url, key, base } = window.DN;
const sb = window.supabase.createClient(url, key);
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = id => `<svg class="i" aria-hidden="true"><use href="#${esc(id)}"/></svg>`;
const VB = [['y', 'up', 'Yaradı'], ['b', 'mid', 'Biraz'], ['n', 'down', 'Yaramadı']];
const DUR = ['Birkaç saat', '1 gün', '2-3 gün', 'Hâlâ sürüyor'];
const MIN = 10; // yüzde göstermek için gereken en az deneyim
let user = null;
let afterLogin = null;
let healthOK = false;
async function loadConsent() {
  healthOK = false;
  if (!user) return;
  const { data } = await sb.from('dn_consents').select('health_at').maybeSingle();
  healthOK = !!data?.health_at;
}

function toast(t) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t;
  document.body.appendChild(d); setTimeout(() => d.remove(), 3200);
}
function ago(ts) {
  const s = (Date.now() - new Date(ts)) / 1000;
  if (s < 60) return 'az önce';
  if (s < 3600) return Math.floor(s / 60) + ' dk önce';
  if (s < 86400) return Math.floor(s / 3600) + ' saat önce';
  return Math.floor(s / 86400) + ' gün önce';
}
function when(ts) {
  const d = new Date(ts), now = new Date();
  const t = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const day = Math.round((new Date(d.toDateString()) - new Date(now.toDateString())) / 864e5);
  return (day === 0 ? 'Bugün ' : day === 1 ? 'Yarın ' : day === -1 ? 'Dün ' : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + ' ') + t;
}
function trErr(e) {
  const m = e?.message || String(e);
  if (/Invalid login/i.test(m)) return 'E-posta veya şifre hatalı.';
  if (/not confirmed/i.test(m)) return 'E-postanı henüz onaylamadın. Gelen kutundaki linke tıkla, sonra tekrar giriş yap.';
  if (/already registered|already been registered/i.test(m)) return 'Bu e-posta zaten kayıtlı, giriş yapabilirsin.';
  if (/Password should be/i.test(m)) return 'Şifre en az 6 karakter olmalı.';
  if (/rate limit/i.test(m)) return 'Çok fazla deneme yapıldı, biraz sonra tekrar dene.';
  if (/duplicate key/i.test(m)) return 'Bu zaten kayıtlı.';
  if (/SAGLIK_RIZA_GEREKLI/.test(m)) return 'Sağlık kategorisi için önce onay vermen gerekiyor.';
  return m;
}

/* ---------- Ortak alt sayfa (sheet) ---------- */
function sheet(html) {
  $('#sheet').innerHTML = html ? `<div class="ov" id="ov"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>` : '';
}
document.addEventListener('click', e => { if (e.target.id === 'ov' || e.target.closest('[data-close]')) sheet(''); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') sheet(''); });

/* ---------- Giriş / kayıt ---------- */
function authSheet(mode = 'in', note = '') {
  sheet(`<div class="sh"><h2>${mode === 'in' ? 'Giriş yap' : 'Hesap oluştur'}</h2><button class="x" data-close aria-label="Kapat">${ic('close')}</button></div>
  ${note ? `<p class="muted" style="margin:6px 0 0">${esc(note)}</p>` : ''}
  <div class="tabs"><button type="button" data-mode="in" aria-pressed="${mode === 'in'}">Giriş</button><button type="button" data-mode="up" aria-pressed="${mode === 'up'}">Kayıt ol</button></div>
  <form class="fl" id="authf" data-mode="${mode}">
   <label>E-posta<input class="f" id="ae" type="email" autocomplete="email" required></label>
   <label>Şifre<span class="pw"><input class="f" id="ap" type="password" minlength="6" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}" required><button class="pwt" type="button" id="pwt" aria-label="Şifreyi göster" aria-pressed="false">${ic('eye')}</button></span></label>
   ${mode === 'up' ? `<label class="chk"><input type="checkbox" id="aterms" required><span>18 yaşından büyüğüm ve <a href="${base}kullanim-sartlari/">Kullanım Şartları</a>'nı kabul ediyorum.</span></label>` : ''}
   <button class="btn" type="submit">${mode === 'in' ? 'Giriş yap' : 'Kayıt ol'}</button>
  </form><div id="amsg"></div>
  <p class="muted" style="margin:14px 0 0">${mode === 'up' ? `Kişisel verilerin <a href="${base}kvkk/">KVKK Aydınlatma Metni</a>'ne göre işlenir. ` : ''}Oyların anonim görünür; e-postan kimseyle paylaşılmaz.</p>`);
  setTimeout(() => $('#ae')?.focus(), 50);
}
document.addEventListener('click', e => {
  const t = e.target.closest('#pwt');
  if (t) { e.preventDefault(); const i = $('#ap'), show = i.type === 'password'; i.type = show ? 'text' : 'password'; t.setAttribute('aria-pressed', show); t.setAttribute('aria-label', show ? 'Şifreyi gizle' : 'Şifreyi göster'); i.focus(); return; }
  const b = e.target.closest('[data-mode]'); if (b && b.tagName === 'BUTTON') authSheet(b.dataset.mode);
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'authf') return;
  e.preventDefault();
  const mode = e.target.dataset.mode, email = $('#ae').value.trim(), password = $('#ap').value;
  const btn = e.target.querySelector('button'); btn.disabled = true;
  const msg = (t, ok) => { $('#amsg').innerHTML = `<p class="msg ${ok ? 'ok' : 'err'}">${esc(t)}</p>`; };
  try {
    if (mode === 'in') {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      sheet(''); toast('Giriş yapıldı');
      user = (await sb.auth.getUser()).data.user; await loadConsent();
      const f = afterLogin; afterLogin = null; f && f();
    } else {
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { site: 'denedim' }, emailRedirectTo: location.href } });
      if (error) throw error;
      if (data.session) { sheet(''); toast('Hoş geldin!'); const f = afterLogin; afterLogin = null; f && f(); }
      else msg('Onay e-postası gönderdik. Linke tıkladıktan sonra bu sayfaya dönüp giriş yap.', true);
    }
  } catch (err) { msg(trErr(err)); }
  btn.disabled = false;
});
function needLogin(fn, note) {
  if (user) return true;
  afterLogin = fn; authSheet('in', note || 'Oy vermek ve takip başlatmak için giriş yap.');
  return false;
}

/* ---------- Sağlık verisi açık rızası ---------- */
function needHealth(fn) {
  if (!window.PB?.health || healthOK) return true;
  afterHealth = fn;
  sheet(`<div class="sh"><h2>Sağlık verisi onayı</h2><button class="x" data-close aria-label="Kapat">${ic('close')}</button></div>
  <p style="margin:10px 0 0">Sağlık kategorisindeki oyların ve notların bir sağlık sorunu yaşadığını gösterebilir. KVKK'ya göre bunları ancak açık rızanla işleyebiliriz.</p>
  <div class="rz"><b>Onay verirsen:</b><ul>
   <li>Sağlık kategorisindeki oyların, takiplerin ve notların hesabınla birlikte saklanır,</li>
   <li>adın veya e-postan olmadan toplu sonuçlarda kullanılır,</li>
   <li>Supabase'in Almanya'daki sunucularında tutulur.</li></ul>
   <p style="margin:8px 0 0">İsteğe bağlıdır. Vermezsen diğer kategorileri kullanmaya devam edersin. İstediğin zaman hesap menüsünden geri alabilirsin; o zaman bu kayıtlar silinir.</p></div>
  <p class="muted" style="margin:0">Tam metin: <a href="${base}acik-riza/">Açık Rıza Metni</a></p>
  <div class="acts"><button class="btn" type="button" id="hyes">Okudum, onaylıyorum</button><button class="btn soft" type="button" data-close>Vazgeç</button></div>`);
  return false;
}
let afterHealth = null;
document.addEventListener('click', async e => {
  if (!e.target.closest('#hyes')) return;
  const { error } = await sb.rpc('dn_give_health_consent');
  if (error) return toast(trErr(error));
  healthOK = true; sheet(''); toast('Onayın kaydedildi');
  const f = afterHealth; afterHealth = null; f && f();
});
const gate = (fn, note) => needLogin(() => needHealth(fn) && fn(), note) && needHealth(fn);

/* ---------- Bildirimler ---------- */
const push = {
  ok: 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window,
  ios: /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  standalone: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(() => {});
async function pushState() {
  if (!push.ok) return push.ios && !push.standalone ? 'install' : 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    return sub && Notification.permission === 'granted' ? 'on' : 'off';
  } catch (_) { return 'off'; }
}
const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
async function enablePush() {
  if (!user) { afterLogin = enablePush; authSheet('in', 'Bildirimler için giriş yap.'); return false; }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('Bildirim izni verilmedi'); return false; }
  try {
    const { data: key, error: ke } = await sb.rpc('dn_vapid_public'); if (ke || !key) throw ke || new Error('Anahtar alınamadı');
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) });
    const j = sub.toJSON();
    const { error } = await sb.rpc('dn_push_subscribe', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
    if (error) throw error;
    await sb.rpc('dn_push_test');
    toast('Bildirimler açıldı, deneme bildirimi geliyor');
    return true;
  } catch (e) { toast('Bildirim açılamadı: ' + trErr(e)); return false; }
}
function pushCard(st) {
  const t = {
    on: `<p><b>Bildirimler açık.</b> Cevap zamanı gelince telefonuna haber vereceğiz.</p><button class="btn soft sm" type="button" id="ptest">Deneme bildirimi</button>`,
    off: `<p><b>Unutma diye haber verelim mi?</b> Denediğin yöntemin cevap zamanı gelince bildirim gönderelim.</p><button class="btn sm" type="button" id="pon">Bildirimleri aç</button>`,
    install: `<p><b>iPhone'da bildirim için:</b> Safari'de alttaki Paylaş düğmesine dokun, <b>Ana Ekrana Ekle</b>'yi seç. Sonra Denedim'i ana ekrandaki ikondan açıp buradan bildirimleri aç.</p>`,
    denied: `<p><b>Bildirimler kapalı.</b> Telefonunun Ayarlar → Bildirimler bölümünden Denedim'e izin verirsen açılır.</p>`,
  }[st];
  return t ? `<div class="pcard">${ic('clock')}<div>${t}</div></div>` : '';
}
async function offerPush() {
  let shown = false; try { shown = sessionStorage.getItem('dn_push_offer'); } catch (_) {}
  const st = await pushState();
  if (shown || !['off', 'install'].includes(st)) return;
  try { sessionStorage.setItem('dn_push_offer', '1'); } catch (_) {}
  sheet(`<div class="sh"><h2>Yarın sana soralım mı?</h2><button class="x" data-close aria-label="Kapat">${ic('close')}</button></div>
  <p style="margin:10px 0 0">Takibe aldın. Cevap zamanı gelince telefonuna bildirim gelirse unutmazsın.</p>
  ${st === 'off' ? `<div class="acts"><button class="btn" type="button" id="pon">Bildirimleri aç</button><button class="btn soft" type="button" data-close>Şimdi değil</button></div>` : pushCard('install')}`);
}
document.addEventListener('click', async e => {
  const on = e.target.closest('#pon');
  if (on) { on.disabled = true; const ok = await enablePush(); if (ok) sheet(''); on.disabled = false; page?.refresh?.(); return; }
  if (e.target.closest('#ptest')) { const { error } = await sb.rpc('dn_push_test'); toast(error ? trErr(error) : 'Deneme bildirimi gönderildi'); }
});

/* ---------- Üst bar ---------- */
async function hdr() {
  if (!$('#acct')) return;
  $('#acct').innerHTML = ic('user') + (user ? '' : '<span class="t">Giriş</span>');
  const trk = $('#trk');
  trk.querySelector('.dot')?.remove();
  if (!user) return;
  const { count } = await sb.from('dn_trials').select('id', { count: 'exact', head: true }).is('answered_at', null).lte('due_at', new Date().toISOString());
  if (count) trk.insertAdjacentHTML('beforeend', `<span class="dot">${count}</span>`);
}
$('#acct')?.addEventListener('click', () => {
  if (!user) return authSheet('in');
  sheet(`<div class="sh"><h2>Hesabım</h2><button class="x" data-close aria-label="Kapat">${ic('close')}</button></div>
  <p class="muted">${esc(user.email)}</p>
  <p style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn soft" href="${base}takibim/">${ic('clock')}Takibim</a><button class="btn" id="logout" type="button">Çıkış yap</button></p>
  <h2 style="margin:22px 0 6px;font-size:16px">Verilerin</h2>
  <div class="acts">${healthOK ? '<button class="btn danger" type="button" id="hno">Sağlık rızamı geri çek</button>' : ''}<button class="btn danger" type="button" id="delme">Denedim verilerimi sil</button></div>
  <p class="muted" style="margin:12px 0 0"><a href="${base}kvkk/">KVKK Aydınlatma</a> · <a href="${base}acik-riza/">Açık Rıza</a> · <a href="${base}iletisim/">İletişim</a></p>`);
});
function confirmSheet(title, text, btn, rpc, done) {
  sheet(`<div class="sh"><h2>${title}</h2><button class="x" data-close aria-label="Kapat">${ic('close')}</button></div>
  <p style="margin:10px 0 0">${text}</p>
  <div class="acts"><button class="btn danger" type="button" id="cfy">${btn}</button><button class="btn soft" type="button" data-close>Vazgeç</button></div>`);
  $('#cfy').addEventListener('click', async () => {
    const { error } = await sb.rpc(rpc);
    if (error) return toast(trErr(error));
    sheet(''); toast(done); await loadConsent(); page?.refresh(); hdr();
  });
}
document.addEventListener('click', e => {
  if (e.target.closest('#hno')) confirmSheet('Sağlık rızasını geri çek', 'Sağlık kategorisindeki <b>tüm oyların, takiplerin ve notların silinecek</b>. Bu geri alınamaz. Diğer kategorilerdeki kayıtların kalır.', 'Geri çek ve sil', 'dn_withdraw_health_consent', 'Rızan geri alındı, sağlık kayıtların silindi');
  if (e.target.closest('#delme')) confirmSheet('Denedim verilerini sil', 'Denedim\'deki <b>tüm oyların, takiplerin, notların ve onayların silinecek</b>. Bu geri alınamaz. Giriş hesabın İkilem ile ortak olduğu için silinmez; onu da sildirmek istersen İletişim sayfasındaki adrese yaz.', 'Hepsini sil', 'dn_delete_my_data', 'Denedim verilerin silindi');
});
document.addEventListener('click', async e => {
  if (e.target.closest('#logout')) { await sb.auth.signOut(); sheet(''); toast('Çıkış yapıldı'); }
});

/* ---------- Arama ---------- */
(() => {
  const q = $('#q'), box = $('#sres'), bar = $('#bar1');
  if (!q) return;
  $('#sbtn').addEventListener('click', () => { bar.classList.add('s'); q.focus(); });
  $('#sx').addEventListener('click', e => { e.preventDefault(); bar.classList.remove('s'); q.value = ''; box.hidden = true; });
  const low = s => s.toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/â/g, 'a');
  q.addEventListener('input', () => {
    const v = low(q.value.trim());
    if (!v) { box.hidden = true; return; }
    const byTitle = [], byMethod = [];
    for (const x of window.IDX) {
      if (low(x.t).includes(v)) byTitle.push({ x });
      else { const m = (x.m || []).find(n => low(n).includes(v)); if (m) byMethod.push({ x, m }); }
    }
    const r = [...byTitle, ...byMethod].slice(0, 8);
    box.innerHTML = r.length ? r.map(({ x, m }) => `<a href="${base}${esc(x.s)}/"><span>${esc(x.t)}</span><small>${m ? `<span class="hit">${esc(m)}</span>` : esc(x.c)}</small></a>`).join('')
      : `<p>“${esc(q.value.trim())}” için bir şey bulamadık. Başka bir kelimeyle dene.</p>`;
    box.hidden = false;
  });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = box.querySelector('a'); if (a && !box.hidden) location.href = a.href; } });
  document.addEventListener('click', e => { if (!e.target.closest('.sbox')) box.hidden = true; });
})();

/* ---------- Sorun sayfası ---------- */
function problemPage() {
  const P = window.PB, ids = P.methods.map(m => m.id);
  const st = { stats: {}, mine: {}, trials: {}, open: false, sugg: [], supported: new Set() };
  const tot = id => { const s = st.stats[id] || { y: 0, b: 0, n: 0, verified: 0 }; const t = s.y + s.b + s.n; return { ...s, t, py: t ? Math.round(s.y / t * 100) : 0, pb: t ? Math.round(s.b / t * 100) : 0 }; };

  async function load() {
    const jobs = [sb.rpc('dn_stats', { p_problem: P.id })];
    if (user) jobs.push(
      sb.from('dn_votes').select('method_id,result,verified').in('method_id', ids),
      sb.from('dn_trials').select('id,method_id,due_at').is('answered_at', null).in('method_id', ids));
    const [s, v, t] = await Promise.all(jobs);
    st.stats = {}; (s.data || []).forEach(r => st.stats[r.method_id] = r);
    st.mine = {}; (v?.data || []).forEach(r => st.mine[r.method_id] = r);
    st.trials = {}; (t?.data || []).forEach(r => st.trials[r.method_id] = r);
    if (Object.keys(st.mine).length) st.open = true;
    render();
  }

  function render() {
    const all = ids.reduce((a, id) => a + tot(id).t, 0);
    $('#pmeta').textContent = `${P.methods.length} yöntem · ${all.toLocaleString('tr')} deneyim`;
    let ms = [...P.methods];
    if (st.open) ms.sort((a, b) => { const A = tot(a.id), B = tot(b.id); return (B.t >= MIN) - (A.t >= MIN) || B.py - A.py || B.t - A.t; });
    const best = st.open ? ms.find(m => tot(m.id).t >= MIN) : null;
    $('#tip').innerHTML = !st.open
      ? `<p class="tip">Denediklerini oyla. Yeni deneyeceksen <b>Şimdi deniyorum</b> de, ertesi gün sana soralım.</p>`
      : best ? `<div class="best">${ic('star')}<span>En çok işe yarayan: <b>${esc(best.name)}</b>, %${tot(best.id).py}${st.stats[best.id]?.dur != null ? ' · genelde ' + DUR[st.stats[best.id].dur].toLocaleLowerCase('tr') + ' içinde' : ''}</span></div>`
      : `<p class="tip">Henüz yeterli deneyim yok. Bir yöntem ${MIN} deneyime ulaşınca yüzdeler görünür. Linki paylaşarak hızlandırabilirsin.</p>`;
    $('#list').innerHTML = ms.map((m, r) => {
      const a = tot(m.id), v = st.mine[m.id], tr = st.trials[m.id], enough = a.t >= MIN;
      const due = tr && new Date(tr.due_at) <= new Date();
      let sub = '';
      if (st.open) sub = enough
        ? `<div class="pb"><i style="width:${a.py}%;background:var(--ok)"></i><i style="width:${a.pb}%;background:var(--mid)"></i><i style="width:${100 - a.py - a.pb}%;background:var(--no)"></i></div><div class="st"><span><b>%${a.py}</b> yaradı · ${a.t.toLocaleString('tr')} kişi</span>${a.verified ? `<span class="vf">${ic('check')}${a.verified} takipli</span>` : ''}</div>`
        : `<div class="st"><span>${a.t ? `Henüz ${a.t} deneyim` : 'Henüz deneyim yok'}</span>${a.verified ? `<span class="vf">${ic('check')}${a.verified} takipli</span>` : ''}</div>`;
      else sub = `<div class="pb lock" aria-hidden="true"><i style="width:55%;background:var(--ok)"></i><i style="width:20%;background:var(--mid)"></i><i style="width:25%;background:var(--no)"></i></div>`;
      if (!v) sub += tr ? (due ? `<a class="try" href="${base}takibim/">${ic('clock')}Cevap zamanı geldi</a>` : `<button class="try" disabled>${ic('clock')}Takipte · ${esc(when(tr.due_at))} soracağız</button>`)
        : `<button class="try" data-t="${m.id}">${ic('clock')}Şimdi deniyorum</button>`;
      else if (v.verified) sub += `<div class="st"><span class="vf">${ic('check')}Takipli oyun</span></div>`;
      return `<div class="opt${v ? ' voted' : ''}"><div class="ic">${ic(m.icon)}</div><div><p class="nm">${st.open && enough ? `<span class="rk">${r + 1}.</span>` : ''}${esc(m.name)}</p>${sub}</div>
      <div class="vb" data-k="${m.id}">${VB.map(([c, i, l]) => `<button type="button" data-v="${c}" aria-pressed="${v?.result === c}" aria-label="${esc(m.name)}: ${l}" title="${l}"${v?.verified ? ' disabled' : ''}>${ic(i)}</button>`).join('')}</div></div>`;
    }).join('');
    const n = Object.keys(st.mine).length;
    $('#dock').innerHTML = !user ? `<p>Oy vermek için giriş yap</p><button class="btn" type="button" id="dlog">Giriş yap</button>`
      : st.open ? `<p>${n} yöntem oyladın, teşekkürler.</p><button class="btn soft sm" type="button" id="share">Paylaş</button>`
      : n ? `<p><b>${n}</b> yöntem işaretledin</p><button class="btn" type="button" id="see">Sonuçları gör</button>`
      : `<p>Sonuçlar oy verince açılır</p><button class="btn" type="button" disabled>Sonuçları gör</button>`;
  }

  async function vote(mid, v) {
    const cur = st.mine[mid]?.result, nv = cur === v ? null : v;
    const prev = st.mine[mid], ps = { ...(st.stats[mid] || { y: 0, b: 0, n: 0, verified: 0 }) };
    const s = st.stats[mid] = { ...ps };
    if (cur) s[cur]--; if (nv) s[nv]++;
    if (nv) st.mine[mid] = { method_id: mid, result: nv, verified: false }; else delete st.mine[mid];
    render();
    const { error } = await sb.rpc('dn_cast_vote', { p_method: mid, p_result: nv });
    if (error) { st.stats[mid] = ps; if (prev) st.mine[mid] = prev; else delete st.mine[mid]; render(); toast(trErr(error)); }
  }

  async function loadSide() {
    const [sg, nt] = await Promise.all([
      sb.rpc('dn_suggestion_counts', { p_problem: P.id }),
      sb.from('dn_notes').select('id,body,created_at').eq('problem_id', P.id).order('created_at', { ascending: false }).limit(20)]);
    st.sugg = sg.data || [];
    st.supported = new Set();
    if (user && st.sugg.length) {
      const { data } = await sb.from('dn_suggestion_supports').select('suggestion_id').in('suggestion_id', st.sugg.map(x => x.id));
      (data || []).forEach(r => st.supported.add(r.suggestion_id));
    }
    $('#sugg').innerHTML = st.sugg.map(x => `<div class="pend"><span>${ic('clock')} <b>${esc(x.name)}</b> · ${x.supports}/10 kişi</span>${st.supported.has(x.id) ? '<span class="muted">Desteklendi</span>' : `<button class="btn soft sm" type="button" data-sup="${x.id}">Ben de denedim</button>`}</div>`).join('')
      + (st.sugg.length ? '<p class="muted" style="margin:8px 0 0">10 kişi denediğini söyleyince yöntem listeye eklenir.</p>' : '');
    const notes = nt.data || [];
    $('#notes').innerHTML = notes.length ? notes.map(n => `<div class="note"><p>${esc(n.body)}</p><small>Bir kullanıcı · ${ago(n.created_at)}</small></div>`).join('')
      : '<p class="muted">Henüz not yok. İlk notu sen bırak.</p>';
  }

  document.addEventListener('click', async e => {
    const b = e.target.closest('.vb button');
    if (b && !b.disabled) { const mid = +b.parentElement.dataset.k, v = b.dataset.v, go = () => vote(mid, v); if (gate(go)) go(); return; }
    const t = e.target.closest('.try[data-t]');
    if (t) {
      const mid = +t.dataset.t;
      const go = async () => { const { error } = await sb.rpc('dn_start_trial', { p_method: mid }); if (error) return toast(trErr(error)); toast('Takibe alındı, ertesi gün soracağız'); await load(); hdr(); offerPush(); };
      if (gate(go, 'Takip başlatmak için giriş yap.')) go();
      return;
    }
    if (e.target.closest('#see')) { st.open = true; render(); scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (e.target.closest('#dlog')) { authSheet('in'); return; }
    if (e.target.closest('#share')) {
      const u = location.href.split('#')[0];
      try { if (navigator.share) await navigator.share({ title: document.title, url: u }); else { await navigator.clipboard.writeText(u); toast('Link kopyalandı'); } } catch (_) {}
      return;
    }
    const s = e.target.closest('[data-sup]');
    if (s) {
      const id = +s.dataset.sup;
      const go = async () => { const { error } = await sb.rpc('dn_support', { p_sugg: id }); if (error) return toast(trErr(error)); loadSide(); };
      if (gate(go, 'Desteklemek için giriş yap.')) go();
    }
  });
  document.addEventListener('submit', async e => {
    if (e.target.id === 'addf') {
      e.preventDefault();
      const name = $('#addi').value.trim(); if (name.length < 2) return;
      const go = async () => { const { error } = await sb.rpc('dn_suggest', { p_problem: P.id, p_name: name }); if (error) return toast(trErr(error)); $('#addi').value = ''; toast('Önerin eklendi'); loadSide(); };
      if (gate(go, 'Yöntem önermek için giriş yap.')) go();
    }
    if (e.target.id === 'notef') {
      e.preventDefault();
      const body = $('#notei').value.trim(); if (body.length < 3) return toast('Not en az 3 karakter olmalı');
      const go = async () => { const { error } = await sb.from('dn_notes').insert({ problem_id: P.id, body }); if (error) return toast(trErr(error)); $('#notei').value = ''; toast('Notun paylaşıldı'); loadSide(); };
      if (gate(go, 'Not bırakmak için giriş yap.')) go();
    }
  });
  return { refresh() { load(); loadSide(); } };
}

/* ---------- Takibim ---------- */
function trackPage() {
  const sel = {};
  let rows = [];
  async function load() {
    if (!user) {
      $('#trk-page').innerHTML = `<div class="emp"><p>Takiplerini görmek için giriş yap.</p><button class="btn" type="button" id="tlog">Giriş yap</button></div>`;
      return;
    }
    const { data, error } = await sb.from('dn_trials').select('id,method_id,started_at,due_at,answered_at,dn_methods(name,icon,dn_problems(title,slug))').order('started_at', { ascending: false }).limit(50);
    if (error) { $('#trk-page').innerHTML = `<p class="msg err">${esc(trErr(error))}</p>`; return; }
    rows = data || []; pst = await pushState(); render();
  }
  let pst = 'unsupported';
  function render() {
    const now = new Date();
    const rank = r => r.answered_at ? 2 : new Date(r.due_at) <= now ? 0 : 1;
    const list = [...rows].sort((a, b) => rank(a) - rank(b));
    $('#trk-page').innerHTML = pushCard(pst) + (list.length ? list.map(r => {
      const m = r.dn_methods, p = m?.dn_problems, k = rank(r), s = sel[r.id] || {};
      return `<div class="ti${k === 0 ? ' due' : ''}"><div class="tl"><div class="ic">${ic(m?.icon || 'plus')}</div><div>
        <div class="tq">${k === 0 ? `<a href="${base}${esc(p?.slug)}/">${esc(p?.title)}</a> için <b>${esc(m?.name)}</b> işe yaradı mı?` : `${esc(m?.name)} · <a href="${base}${esc(p?.slug)}/">${esc(p?.title)}</a>`}</div>
        <div class="tm">Başladın: ${esc(when(r.started_at))}${k === 1 ? ` · ${esc(when(r.due_at))} soracağız` : ''}</div></div></div>
        ${k === 0 ? `<div class="ans" data-i="${r.id}">${VB.map(([c, i, l]) => `<button type="button" data-a="${c}" aria-pressed="${s.v === c}">${ic(i)}${l}</button>`).join('')}</div>
          <p class="lbl">Ne kadar sürede?</p><div class="dur" data-i="${r.id}">${DUR.map((d, j) => `<button type="button" data-d="${j}" aria-pressed="${s.d === j}">${d}</button>`).join('')}</div>
          <p style="margin:12px 0 0"><button class="btn" type="button" data-save="${r.id}"${s.v ? '' : ' disabled'}>Kaydet</button></p>`
        : k === 2 ? `<div class="done">${ic('check')}Cevaplandı · takipli deneyim olarak eklendi</div>` : ''}</div>`;
    }).join('') : `<p class="emp">Henüz takip ettiğin bir şey yok. Bir sorunun sayfasında yöntemin altındaki "Şimdi deniyorum"a dokun.</p>`);
  }
  document.addEventListener('click', async e => {
    if (e.target.closest('#tlog')) { afterLogin = load; authSheet('in'); return; }
    const a = e.target.closest('.ans button'); if (a) { const i = a.parentElement.dataset.i; sel[i] = { ...sel[i], v: a.dataset.a }; render(); return; }
    const d = e.target.closest('.dur button'); if (d) { const i = d.parentElement.dataset.i; sel[i] = { ...sel[i], d: +d.dataset.d }; render(); return; }
    const s = e.target.closest('[data-save]');
    if (s) {
      const id = +s.dataset.save, x = sel[id]; s.disabled = true;
      const { error } = await sb.rpc('dn_answer_trial', { p_trial: id, p_result: x.v, p_duration: x.d ?? null });
      if (error) { toast(trErr(error)); s.disabled = false; return; }
      toast('Teşekkürler, takipli deneyim olarak eklendi'); load(); hdr();
    }
  });
  return { refresh: load };
}

/* ---------- Yasal sayfalarda Kapat: en son bakılan site sayfasına dön ---------- */
(() => {
  const back = document.getElementById('back');
  if (!back) { try { sessionStorage.setItem('dn_last', location.href); } catch (_) {} return; }
  let last = null; try { last = sessionStorage.getItem('dn_last'); } catch (_) {}
  if (last) back.href = last;
})();

/* ---------- Ana sayfa: kategori filtresi ---------- */
function homeFilter() {
  const secs = [...document.querySelectorAll('.cs')];
  if (!secs.length) return;
  const tabs = [...document.querySelectorAll('.cat')];
  const show = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    const cur = secs.some(s => s.dataset.c === h) ? h : secs[0].dataset.c;
    secs.forEach(s => { s.hidden = s.dataset.c !== cur; });
    tabs.forEach(t => t.setAttribute('aria-current', t.hash.slice(1) === cur ? 'true' : 'false'));
  };
  window.addEventListener('hashchange', show);
  show();
}
homeFilter();

/* ---------- Başlat ---------- */
let page = null;
(async () => {
  const { data: { session } } = await sb.auth.getSession();
  user = session?.user || null;
  await loadConsent();
  hdr();
  if (window.PB) page = problemPage(); else if ($('#trk-page')) page = trackPage();
  page?.refresh();
  sb.auth.onAuthStateChange((_e, s) => {
    const was = user?.id; user = s?.user || null;
    if (user?.id !== was) { loadConsent().then(() => { hdr(); page?.refresh(); }); }
  });
})();
})();

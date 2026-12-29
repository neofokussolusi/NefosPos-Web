/* ===== Konfigurasi API (Supabase) =====
   Isi dua nilai ini. Pakai kunci anon / publishable (boleh publik),
   JANGAN PERNAH memakai service_role di sini. */
var NEFOS_API = {
  url: 'https://bzfnrvohwcjnezrqvomu.supabase.co',
  anonKey: 'sb_publishable_LfIa1s8--OFbz7A9sYsa5A__ub81Dr-', // publishable key (aman untuk publik)
  rpc: 'cek_versi_terbaru'
};

/* Mengambil versi terbaru + tautan unduh, sama seperti UpdateManager di aplikasi Android.
   Respons yang diharapkan: { versionCode, versionName, downloadUrl, isForceUpdate, keterangan } */
(function () {
  function parse(j) {
    var d = Array.isArray(j) ? j[0] : j;
    if (!d || !d.versionName || !d.downloadUrl) return null;
    var u;
    try { u = new URL(d.downloadUrl); } catch (e) { return null; }
    if (u.protocol !== 'https:') return null;
    return {
      code: +d.versionCode || 0,
      name: String(d.versionName),
      url: u.href,
      notes: String(d.keterangan || '').replace(/\\n/g, '\n').trim()
    };
  }
  if (typeof module !== 'undefined') module.exports = { parse: parse };
  if (typeof document === 'undefined') return;

  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  function show(v) {
    $$('[data-app-version]').forEach(function (e) { e.textContent = 'v' + v.name; });
    $$('[data-app-meta]').forEach(function (e) { e.hidden = false; });
    $$('[data-app-download]').forEach(function (a) {
      a.href = v.url; a.setAttribute('download', '');
      a.removeAttribute('data-toast'); a.onclick = null;
    });
    if (v.notes) $$('[data-app-notes]').forEach(function (e) {
      e.querySelector('[data-app-notes-body]').textContent = v.notes; e.hidden = false;
    });
  }

  if (!NEFOS_API.url || !NEFOS_API.anonKey) return; // belum dikonfigurasi: tampilan bawaan tetap dipakai
  var h = { 'apikey': NEFOS_API.anonKey, 'Content-Type': 'application/json' };
  if (NEFOS_API.anonKey.indexOf('eyJ') === 0) h.Authorization = 'Bearer ' + NEFOS_API.anonKey;
  var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 8000);
  fetch(NEFOS_API.url.replace(/\/+$/, '') + '/rest/v1/rpc/' + NEFOS_API.rpc,
        { method: 'POST', headers: h, body: '{}', signal: ctl.signal })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (j) { var v = parse(j); if (v) show(v); })
    .catch(function (e) { console.warn('Cek versi gagal:', e); })
    .then(function () { clearTimeout(t); });
})();

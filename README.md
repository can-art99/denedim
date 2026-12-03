# denedim.

Günlük dertlerde insanların denediği yöntemler ve gerçekten işe yarayıp yaramadığı.

- `build.mjs` — Supabase'den kategori/sorun/yöntem listesini çeker, her sorun için ayrı statik sayfa üretir (`dist/`).
- `src/` — stil, tarayıcı kodu (`app.js`), ikonlar, supabase-js.
- `.github/workflows/deploy.yml` — her push'ta ve her gece siteyi derleyip GitHub Pages'e yayınlar.
- Veritabanı: Supabase, `dn_` önekli tablolar.

Yerelde önizleme: `ALLOW_FALLBACK=1 node build.mjs` (internet yoksa `catalog.json` kullanılır).

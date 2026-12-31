# Iqra Island website

- `../website/` is what Vercel serves. In Vercel, set **Root Directory** to `website`.
- This folder is the source. Change it here, then run `python3 build.py` to rebuild `../website/`.
- Tests: `node --test test/access.test.mjs`
- Switching on parent accounts: see `../website/SETUP.txt`. Keys and passwords go in Vercel's settings, never in this repository.

| Path | What it is |
|---|---|
| `app/index.html` | The children's app, before the website links are added |
| `build.py` | Page text, layout and the build |
| `src/` | Styles, scripts, pictures, offline code |
| `api/` | Sign-in, invitations, protected app |
| `supabase/schema.sql` | Database tables |

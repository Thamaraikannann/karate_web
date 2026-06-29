# Image assets — Japan Shito-Kai Karate Academy

Place all files in this folder (`images/`). Use **exact filenames** below.

## Required files (your folder)

| File | Used on site |
|------|----------------|
| `japan_shito_kai_logo.png` | Logo — header, footer, login, favicon, admin |
| `master_photo.png` | Hero portrait, profile section, achievements page hero |
| `academy_champions.jpg` | Academy section, hero backdrop |
| `hanshi_anandan.jpg` | Guru section, gallery, masters card |
| `master_group.jpg` | Masters team banner & cards |
| `black_belt_certificate.png` | Certificates / awards grid |
| `best_student_award.png` | Certificates / awards grid |
| `grand_champion_2019.png` | Certificates / awards grid, gallery |
| `karate_maanavar_2026.png` | Certificates / awards grid, gallery |
| `kolli_hills_2025.png` | Certificates / awards grid, gallery |

## Path rule

- HTML: `images/filename.ext`
- JavaScript: filename only (e.g. `academy_champions.jpg`) — `assetPath()` adds `images/`
- **Do not** use Unsplash or external URLs for gallery; admin CMS uses local files only.

## Sections (all use `<img>` tags, not CSS backgrounds)

- **Academy** — `academy_champions.jpg` in `index.html`
- **Guru** — `hanshi_anandan.jpg` in `index.html`
- **Profile** — `master_photo.png` in `index.html`
- **Certificates / Awards** — JS grid from achievement catalog PNGs
- **Masters** — `master_group.jpg` banner + per-master images in carousel
- **Gallery** — all 10 assets via `DEFAULT_GALLERY` in `script.js`

## Reset cached gallery (if old Unsplash URLs appear)

```javascript
localStorage.removeItem('eka_data_version');
location.reload();
```

# Image audit report — 2026-06-01

## Your `images/` folder (10 files)

All references below map to these filenames only.

## index.html — static `<img>` tags

| Section | File | Path in HTML |
|---------|------|----------------|
| Favicon | `japan_shito_kai_logo.png` | `images/japan_shito_kai_logo.png` |
| Header logo | `japan_shito_kai_logo.png` | `images/japan_shito_kai_logo.png` |
| Hero backdrop | `academy_champions.jpg` | `images/academy_champions.jpg` |
| Hero portrait | `master_photo.png` | `images/master_photo.png` |
| Academy | `academy_champions.jpg` | `images/academy_champions.jpg` |
| Guru | `hanshi_anandan.jpg` | `images/hanshi_anandan.jpg` |
| Profile | `master_photo.png` | `images/master_photo.png` |
| Masters banner | `master_group.jpg` | `images/master_group.jpg` |
| Footer logo | `japan_shito_kai_logo.png` | `images/japan_shito_kai_logo.png` |

Dynamic (via `script.js`): certificates grid, masters carousel, gallery.

## style.css — fixed

| Before | After |
|--------|--------|
| Hero `background: url('images/academy_champions.jpg')` + Unsplash | Removed — hero uses `<img class="hero__bg-img">` |
| Login page Unsplash background | Solid gradient only |
| (no other content background images) | — |

## script.js — dynamic images

| Feature | Images |
|---------|--------|
| `DEFAULT_ACHIEVEMENT_CATALOG` | All 5 certificate PNGs |
| `DEFAULT_GALLERY` | 8 local items (no Unsplash) |
| `DEFAULT_KARATE_MASTERS` | `hanshi_anandan.jpg`, `master_photo.png`, `master_group.jpg` |
| `PROFILE_IMAGE` / `LOGO_IMAGE` | `master_photo.png`, `japan_shito_kai_logo.png` |
| `renderHomeAchievements()` | Catalog images via `certImageBlock()` → `images/` |
| `renderHomeGallery()` | `siteImg()` → `images/` |
| `renderMastersCarousel()` | `siteImg()` for banner & cards |

## Other HTML pages

- `login.html`, `admin.html`, `student.html`, `parent.html`, `achievements.html` — logo & profile use `images/` paths.

## Data migration

Version `jsk_v14_images_audit` resets localStorage gallery if it still contains Unsplash or remote URLs.

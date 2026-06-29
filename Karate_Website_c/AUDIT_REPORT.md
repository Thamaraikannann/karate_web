# Japan Shito-Kai Karate Academy — Production Audit

**Date:** 2026-06-01  
**Theme:** Black + Gold + Deep Red (luxury martial arts)  
**Stack:** Static HTML/CSS/JS + localStorage (frontend-only portals)

## Deliverables

| File | Purpose |
|------|---------|
| `index.html` | Public site — hero, academy, guru, profile, certificates, locations map, belts, admission |
| `achievements.html` | Full certificates & awards gallery |
| `login.html` | Admin / Student / Parent portal login |
| `admin.html` | Academy management dashboard |
| `student.html` | Student progress dashboard |
| `parent.html` | Parent family dashboard |
| `style.css` | Premium design system & responsive layout |
| `script.js` | Data layer, auth, CRUD, maps, forms |
| `images/README.md` | Required asset filenames |

## v6.0 Premium updates

1. **Hero** — Two-column layout with Kohai portrait, Hanshi credit line, local `academy_champions.jpg` backdrop, animated stats synced to admin homepage stats.
2. **Navigation** — Slide-in mobile menu, backdrop overlay, body scroll lock, hamburger animation.
3. **Namakkal data** — Events, branches, and gallery use real district locations (Erumapatti, Pavithram, Namakkal) and local certificate images.
4. **Certificates** — Quick Preview modal on homepage; full detail on `achievements.html`.
5. **Footer** — Multi-column links, contact, and dojo pins.
6. **Migration** — `jsk_v11_premium` upgrades legacy demo events/gallery/stats automatically.

## Image assets

Place all files in `images/` (see `images/README.md`). Missing files show a styled placeholder — no broken icons.

## Demo portal credentials

| Role | Username | Password |
|------|----------|------------|
| Admin | `admin` | `admin123` |
| Student | `student` | `student123` |
| Parent | `parent` | `parent123` |

## Reset cached demo data

```javascript
localStorage.removeItem('eka_data_version');
location.reload();
```

## Contact (site)

- Phone: [9342230603](tel:9342230603)
- Email: thamaraikannan20060415@gmail.com

## Suggested next steps (optional)

- Deploy to Netlify / GitHub Pages with HTTPS
- Replace demo passwords with a real backend API
- Add `loading="lazy"` on all below-fold images in custom hosting

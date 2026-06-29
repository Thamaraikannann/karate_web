# Japan Shito-Kai Karate Academy — Bug Report

**Audit date:** 1 June 2026  
**Scope:** Static site (`index.html`, `admin.html`, `achievements.html`, `login.html`, `student.html`, `parent.html`) + `script.js` + `style.css`  
**Rule:** Bug fixes only — no new features.

---

## Summary

| Severity | Count | Fixed |
|----------|-------|-------|
| High     | 2     | Yes   |
| Medium   | 4     | Yes   |
| Low      | 3     | Yes   |

All listed bugs have been fixed in this pass.

---

## 1. Broken images

### BUG-IMG-01 — Dynamic images lack error fallback (Medium) — FIXED

**Area:** `siteImg()` used by gallery, masters, hero CMS blocks, certificate previews  
**Symptom:** Invalid admin-entered filenames show browser broken-image icons; no graceful fallback.  
**Root cause:** Only `certImageBlock()` wired `onerror`; `siteImg()` did not.  
**Fix:** Added `handleSiteImgError()` and default `onerror` on `siteImg()` output.

### BUG-IMG-02 — Static bundled images (Low) — No action required

**Area:** `images/` directory  
**Status:** All 10 documented assets are present on disk. Static `<img>` tags in HTML resolve correctly when served over HTTP.

---

## 2. JavaScript errors

### BUG-JS-01 — Duplicate `initPublicNav()` on achievements page (Medium) — FIXED

**Area:** `achievements.html` boot path  
**Symptom:** Nav toggle and smooth-scroll handlers registered twice; mobile menu can open/close in one tap.  
**Root cause:** `DOMContentLoaded` calls `initPublicNav()`, and `initAchievementsPage()` called it again.  
**Fix:** Added `publicNavReady` guard so navigation initializes once per page.

### BUG-JS-02 — Counter observers could attach twice (Low) — FIXED

**Area:** `initCounters()`  
**Symptom:** Re-rendering stats (CMS sync) could re-observe the same `[data-count]` nodes.  
**Root cause:** No marker on already-initialized counters; boot also ran counters before hero HTML was replaced.  
**Fix:** Skip nodes with `data-counter-ready`; removed redundant boot-time `initCounters()` call.

### BUG-JS-03 — Syntax / parse errors (Info)

**Status:** `node --check script.js` passes. No syntax errors found.

---

## 3. Missing sections

**Status:** All major homepage sections exist (`#home`, `#about`, `#guru`, `#profile`, `#achievements`, `#programs`, `#masters`, `#belts`, `#gallery`, `#branches`, `#contact`). Dynamic containers (`#beltTimelineInteractive`, `#galleryGrid`, `#mastersFeaturedGrid`, etc.) populate via JS on load.

No missing-section bugs found.

---

## 4. Responsive issues

### BUG-CSS-01 — Homepage stats grid layout with 5 items (Medium) — FIXED

**Area:** `#homepageStatsGrid` using `.grid-4`  
**Symptom:** Five stat cards in a four-column grid leave the fifth item alone on a second row with uneven spacing.  
**Root cause:** `DEFAULT_HOMEPAGE_STATS` has 5 entries; container used 4-column grid.  
**Fix:** Replaced with `.grid-5` and responsive breakpoints (5 → 3 → 2 → 1 columns).

---

## 5. Navigation issues

### BUG-NAV-01 — Gallery unreachable from homepage nav/footer (Medium) — FIXED

**Area:** `index.html` header and footer  
**Symptom:** `#gallery` section exists but had no nav link on the main page (only on `achievements.html`).  
**Fix:** Added `#gallery` links to header nav and footer.

---

## 6. Admin save/load issues

### BUG-ADM-01 — Custom catalog list empty on admin load (High) — FIXED

**Area:** Admin → Certificates → “Custom catalog entries”  
**Symptom:** List always showed empty on first visit until a manual quick-add save.  
**Root cause:** `renderAdminCatalogAchievements()` was never called during `initAdmin()`.  
**Fix:** Call on admin init and on CMS achievements refresh.

### BUG-ADM-02 — Custom catalog read/write storage mismatch (High) — FIXED

**Area:** Quick-add achievement form vs custom catalog list  
**Symptom:** Saving via “Quick add” wrote to `eka_achievement_catalog_full`, but the list read legacy `eka_achievement_catalog`. Deletes targeted the wrong store.  
**Root cause:** Split storage model after `ensureFullAchievementCatalog()` migration.  
**Fix:** List and delete now use user-added entries from the full catalog (entries not in `DEFAULT_ACHIEVEMENT_CATALOG`), keyed by `slug`.

---

## 7. localStorage issues

### BUG-LS-01 — CMS cross-tab sync (Info)

**Status:** `initCmsSync()` listens for `storage` + `jsk:cms-update`. Admin save paths call `notifyCmsChange()` with correct scopes. No corruption or parse-failure bugs found in `readJsonStorage()`.

### BUG-LS-02 — Data version migrations (Info)

**Status:** `DATA_VERSION = 'jsk_v18_premium_belts'` triggers `applyPremiumMigration()` when version changes. If stale data persists, reset with:

```js
localStorage.removeItem('eka_data_version');
location.reload();
```

---

## 8. CSS layout issues

Aside from BUG-CSS-01 (stats grid), no blocking layout bugs found. Gallery lightbox placement inside `<main>` is valid. Leaflet map re-inits safely via `academyMapInstance.remove()` before recreate.

---

## Test plan (post-fix)

1. Open `http://localhost:8765/index.html` — verify all nav links scroll correctly, including Gallery.
2. Resize to mobile — nav toggle opens/closes once; stats grid stacks cleanly.
3. Admin login (`admin` / `admin123`) — Certificates section shows custom catalog on load; quick-add appears in list; delete removes entry.
4. `achievements.html` — mobile nav works without double-toggle.
5. Enter invalid image filename in admin gallery — broken icon replaced/hidden gracefully.

---

## Files changed

- `script.js` — nav guard, counters, siteImg fallback, admin catalog load/sync, helper for user-added achievements
- `style.css` — `.grid-5` responsive layout, `.site-img--missing`
- `index.html` — Gallery nav/footer links
- `BUG_REPORT.md` — this document

# Changelog

All notable changes to the Blocksy child theme. Newest entries first.

## [86exf034k] - 2026-05-05
### Fixed
- `assets/css/components/woo-single.css` (PDP #1 + B4): Replace `aspect-ratio:1/1` with
  `align-self:stretch` + `height:auto` so the wishlist button height tracks the rendered
  ATC flex-row height at all breakpoints instead of locking to `--theme-button-min-height`
  token. Adds `box-sizing:border-box`. Applies to standard product and bundle product selectors.

## [86exe005n] - 2026-05-05
### Fixed
- **Search dropdown — mobile background scroll lock** (CU-86exe005n).
  - **Bug:** When FiboSearch adds `dgwt-wcas-overlay-mobile-on` to `<html>` on mobile, the background page remained scrollable through the overlay.
  - **Fix:** Section 14 added to `assets/css/components/search-dropdown.css` — `overflow: hidden`, `overscroll-behavior: contain`, and `touch-action: none` on `html` and `body` when the overlay class is active. Dropdown wrapper retains `overflow-y: auto` and `-webkit-overflow-scrolling: touch` for smooth internal scroll on iOS.
  - **Scope:** CSS-only, no PHP/JS changes. Cache busting automatic via filemtime enqueue.
  - **Verified:** `body.overflow = hidden`, `html.overflow = hidden` when class active; no regression at desktop (class absent at ≥1024px).

## [86exe3dcv QA polish] - 2026-05-05
### Changed
- `custom/css/checkout-order-summary.css`: Appended [CU-86exe3dcv] block — forces all-white text + SVG icons on the cloned coupon badge (`.bc-wt-coupon-row .bc-wt-coupon-clone`), removes plugin-injected `min-height:100px`, tightens margin from `8px 0` to `4px 0 0 0`. Fixes QA readability and badge-to-subtotal spacing (ClickUp 86exe3dcv).

## [86ewn0gwh kickback] - 2026-05-05

### Changed
- **Awards / "Protect You" section — remove 40 px column padding at mobile + tablet** (CU-86ewn0gwh kickback, Vita 2026-05-05).
  - **Why:** The "1 in 3 people suffer…" text column carries an inline `padding: 0 40px 48px` from the block markup. At desktop the card sits in a 2-column layout where that 40 px gives breathing room; at mobile/tablet the column already reaches the page gutter so the extra 40 px on each side compresses the bullet list awkwardly. Vita: "please remove padding in mobile and tablet version for this section".
  - **Implementation:** `assets/css/components/homepage.css` — added `@media (max-width: 999px) { body.home .wp-block-column[style*="padding-right:40px"][style*="padding-left:40px"] { padding-left: 0 !important; padding-right: 0 !important } }`.
  - **Why attribute selector:** the column has no unique class — it's just `wp-block-column is-vertically-aligned-top is-layout-flow`. Targeting via the inline-style attribute pattern catches this column without affecting unrelated columns elsewhere on the homepage. The bottom 48 px padding is preserved (kept as section breathing room).
  - **Verified:** mobile 375 → padding `0 0 0 0` ✅; tablet 768 → padding `0 0 48px 0` ✅ (bottom retained).
  - Files: `assets/css/components/homepage.css` (+24 lines).

## [86exbe963] - 2026-05-04

### Changed
- **Header middle row height — fixed at iPad-Pro / tablet viewport range (690-1080px)** (CU-86exbe963, QA from Lan 2026-05-01).
  - **Why:** At viewports 690-1080 (the Blocksy mobile-device variant range, including the iPad-Pro CSS swap at 1000-1080), the middle row rendered at 115px (desktop's `headerRowHeight`) creating an excessive vertical gap between the announcement bar and the logo+icons row. Live (`byronbaycandles.com` Next.js) renders the main nav row at 79.5px at the same viewport. Total staging header was 211px vs live's 183px.
  - **Why CSS, not theme_mod:** Setting `header_placements → middle-row → headerRowHeight.tablet = "80"` via `set_theme_mod()` does NOT propagate to Blocksy's dynamic-styles for `header_placements` (verified via Playwright + curl 2026-05-04). `blocksy_output_responsive()` should emit a tablet @media rule when `tablet !== desktop`, but for `header_placements` items the per-section iteration appears to skip per-breakpoint output (only mobile @media is emitted, even with explicit `__changed: ["mobile", "tablet"]`). Filed under "Blocksy edge case".
  - **Implementation:** `assets/css/components/header.css` lines 119-156 — replaced the unscoped `[data-device="mobile"] > [data-row="middle"] > .ct-container { min-height: auto; grid-template-rows: auto }` rule with two media-query-scoped variants:
    - `@media (max-width: 689.98px)` — `min-height: auto !important; grid-template-rows: auto !important` (preserves original mobile auto-shrink behavior)
    - `@media (min-width: 690px) and (max-width: 1080px)` — `min-height: 80px !important; grid-template-rows: 80px !important` (matches live's main-nav row height in the iPad-Pro / tablet range)
  - **Why `!important`:** Blocksy core's `#header [data-row] > div { min-height: var(--shrink-height, var(--height)) }` (specificity 1,1,1) beats unscoped `[data-device="mobile"] > [data-row="middle"] > .ct-container` (specificity 0,3,0). Since we already use `!important` overrides elsewhere for similar Blocksy fights and a higher-specificity selector hop wasn't materially cleaner, kept `!important` here for consistency.
  - **What was NOT changed:** desktop variant (>1080px) middle row still 115px — outside QA scope. Live renders 79.5px at all viewports — flag as a future task if Cam wants desktop also matched (would mean a third media query branch + possible Customizer headerRowHeight desktop adjustment).
  - **Theme_mod state:** kept the (non-functional) `headerRowHeight.tablet = "80"` save in place for documentation purposes — if Blocksy fixes the dynamic-styles edge case in a future release, the theme_mod will start working and the CSS override becomes redundant. No harm in keeping both.
  - **Verified:** 689 (44px auto, unchanged from before fix), 690/768/900/1080 (all 80px ✅), 1400 (115px desktop, unchanged — outside scope).
  - Files: `assets/css/components/header.css` (+24 / -3 lines).

- **Header logo max-height — match Blocksy tablet value (50px) at iPad-Pro range (1000-1080px)** (CU-86exbe963 V2, Vita kickback 2026-05-05).
  - **Why:** After dropping the middle row to 80px (above), at 1000-1080 the logo was still rendering at 80px (the desktop `logoMaxHeight` value) — same height as the row. Result: zero padding above and below the logo, the logo crashed into the bottom edge of the announcement bar. Vita comment "this too close with the logo, please add some spacing here" with screenshot showing the issue at the announcement-bar / logo boundary.
  - **Why this is a Blocksy edge case:** Blocksy's responsive `logoMaxHeight` config is `{desktop: 80, tablet: 50, mobile: 44}`. Tablet value applies natively at 690-999.98px (Blocksy's standard tablet range). At 1000-1080 the iPad-Pro CSS swap shows the mobile-device variant, but Blocksy's responsive CSS still uses the actual viewport's breakpoint (which is "desktop" at 1000-1080), so logo gets `--logo-max-height: 80px`.
  - **Implementation:** `assets/css/components/header.css` line 211 — added `#header [data-id="logo"] .site-logo-container { --logo-max-height: 50px !important }` inside the existing `@media (min-width: 1000px) and (max-width: 1080px)` iPad-Pro swap block.
  - **Result:** logo at 1080 → 50px tall in 80px row → 15px padding above + 15px padding below ✅. Matches live's spacing ratio (live logo 44px in 79.5px row → ~17.75px padding).
  - **Verified at 1080:** middle row 80px, logo 50px, padding-top 15px, padding-bottom 15px.
  - Files: `assets/css/components/header.css` (+10 lines, inside existing iPad-Pro swap block).

- **Header search bar — full content width at iPad-Pro range (1000-1080px)** (CU-86exbe963 V3, Jayr request 2026-05-05 "search box end to end, match content width").
  - **Why:** Blocksy applies a 10px horizontal margin to header-row items (`[data-items] > [data-id]` pattern) for inter-item spacing. On the bottom row that meant the search wrap sat at 79-1001 (width 922) while the logo + icons content area above sat at 69-1011 (width 942) — a 10px shortfall on each side, visually misaligned.
  - **Implementation:** added `[data-device="mobile"] > [data-row="bottom"] [data-id="search"] { margin-left: 0 !important; margin-right: 0 !important }` inside the existing iPad-Pro swap block.
  - **Result at 1080:** search wrap left 69 = logo left ✅; search wrap right 1011 = cart icon right ✅; search bar now exactly the same horizontal extent as the logo+icons row above.
  - Files: `assets/css/components/header.css` (+13 lines, inside existing iPad-Pro swap block).

## [86exerxur] - 2026-05-04

### Changed
- **Mobile header hamburger — match live icon weight + color** (CU-86exerxur, QA from Vita 2026-05-01).
  - **Why:** Blocksy's default trigger SVG (type-1, viewBox 18×14, three filled rectangles height 1.7 with rx=1) painted at `var(--theme-palette-color-3)` (#655B51, darker brown) was visibly heavier than the rest of the mobile icon row (account/wishlist/cart/phone all render at #888888 via explicit `fill="#888888"` on uploaded SVGs). Live (`byronbaycandles.com` Next.js) uses 3 fully-rounded pills (height 2, rx=1) at #888888 — uniform with the rest of the icon row.
  - **Why filter, not custom upload:** Blocksy's trigger panel doesn't expose a custom-SVG upload field (verified by walking `wp-content/themes/blocksy/inc/panel-builder/header/trigger/options.php` — only `triggerIconColor`, `triggerIconSize`, `mobile_menu_trigger_type` available). The official extension point is `apply_filters('blocksy:header:trigger:svg', ...)` in `wp-content/themes/blocksy/inc/panel-builder/header/trigger/view.php`.
  - **Implementation:** `inc/hooks.php` — added a 3-line filter that returns a 24×24 SVG with three rects (`x=2 y=5/11/17 width=20 height=2 rx=1 fill="#888888"`) — capsule pill shape, same visual weight as live. Inline string (no media upload) so the icon always paints in the correct color even if `triggerIconColor` theme_mod drifts later.
  - **Doc:** captured Live + Staging values for ALL 5 mobile-header icons (hamburger, phone, account, wishlist, cart) + announcement-bar truck + search magnifier in new ClickUp parent doc page [Header Icons Reference — Live vs Staging vs Figma](https://app.clickup.com/36771024/docs/13256g-163598/13256g-148118). Sub-page per CU-86exerxur with rollback command + verification screenshot.
  - **Cleanup:** removed unused `icon_source` / `icon` / `triggerIcon` / `customTriggerIcon` keys from `header_placements` → trigger items (Blocksy doesn't honor them on the trigger). Deleted orphan `Menu.svg` attachment (645877) — initial attempt at the Blocksy custom-icon route before discovering the trigger panel has no upload field.
  - Files: `inc/hooks.php` (+38 lines).

## [86exbd8kg] - 2026-05-01

### Changed
- **Mini cart drawer — unified scroll for items + suggested products** (CU-86exbd8kg V3, follow-up to V2 compaction).
  - **Why:** On short viewports Blocksy's stock mini cart renders `<ul.woocommerce-mini-cart>` with its own intrinsic `overflow-y` + tight `max-height`. Only one cart row was visible inside a cramped inner scroll-box while the suggested-products carousel sat below at full height — items appeared cut off (Cam screenshot 2026-04-30). With 1–2 items there was also a large empty gap between the (short) `<ul>` and the suggested-products carousel.
  - **Implementation:** `assets/js/cart-offcanvas.js` — appended a `wrapScrollItems()` IIFE that wraps `<ul.woocommerce-mini-cart>` + `.ct-suggested-products--mini-cart` in a single `<div class="bc-cart-scroll">` after every cart fragment refresh (`wc_fragments_refreshed`, `wc_fragments_loaded`, `added_to_cart`, `removed_from_cart`) plus initial `DOMContentLoaded`. Idempotent — bails if already wrapped. Bails on empty-cart state.
  - **CSS:** `assets/css/components/offcanvas.css` — new "Mini Cart unified scroll" block. `.ct-panel-content-inner` is now `display:flex; flex-direction:column; height:100%`. `.bc-cart-scroll` is `flex:1 1 auto; min-height:0; overflow-y:auto; display:flex; flex-direction:column` (single scroll region inside the drawer body). `<ul>` has its Blocksy `overflow` and `max-height` reset. `.ct-suggested-products--mini-cart` gets `margin-top:auto` — pushes it to the bottom of the scroll area when there's slack (1–2 items), contributes 0 px on overflow (5+ items, natural stacking). Footer (`.woocommerce-mini-cart__total`, `.ct-shipping-progress-mini-cart`, `.bc-mini-cart-totals`, `.woocommerce-mini-cart__buttons`, `.bc-mini-cart-secure`) is pinned via `flex-shrink:0`.
  - **Why JS-wrap, not CSS-only:** `<ul>` and `.ct-suggested-products--mini-cart` come out of WooCommerce/Blocksy as flat siblings inside `.ct-panel-content-inner` along with the totals/footer. There's no PHP filter to re-parent them server-side, and CSS alone can't make TWO siblings share a scroll container while keeping the OTHER siblings outside. The JS wrap is the cleanest, most resilient approach — fragment-refresh-aware and idempotent.
  - **Why `margin-top:auto`, not `justify-content:space-between`:** `space-between` on a flex container with `overflow-y:auto` can render the first child above the visible scroll start when content overflows. `margin-top:auto` is safer.
  - Files: `assets/js/cart-offcanvas.js` (+52 lines), `assets/css/components/offcanvas.css` (+60 lines), `inc/enqueue.php` (touched — `filemtime()` cache-bust). Documented in `docs/patterns/offcanvas.md` (new "Mini Cart Unified Scroll" section + architecture diagram updated to include `assets/js/`) and `docs/patterns/drawer-suggested-products.md` (cross-reference note added to state #1).
  - Bumped `BLOCKSY_CHILD_VERSION` 1.1.3 → 1.1.4.

## [86exemy5y] - 2026-04-30

### Investigated (no code or DB changes)
- **BOGO + 6th Refill FREE coupon audit on `bbcv1.blz.au` (rebuild) and `cart.byronbaycandles.com` (live)** (CU-86exemy5y)
  - **Why:** Task requested verifying a "BOGO" coupon and "6th Refill FREE" coupon on the rebuild before QA Section 1 (`86exdp68h`) could proceed. BOGO had a $0.00 bug history on prior live go-lives, so configuration parity was critical.
  - **Method:** Read-only WP-CLI queries on rebuild, then SSH-audited live (`byronbaycandlescom@35.189.2.37:14054`, Kinsta `byronbaycandlescom.kinsta.cloud`).
  - **Finding 1 — only one BOGO-type coupon exists on either site:** `wp post list --post_type=shop_coupon --meta_key=discount_type --meta_value=wbte_sc_bogo` returned post `643576` `6threfillfree1` and nothing else, on both rebuild and live. Distribution on rebuild: 91 percent / 55 fixed_cart / 10 fixed_product / 4 store_credit / 1 wbte_sc_bogo. The task brief's "BOGO" and "6th Refill" are the same coupon — the WT Smart Coupon Pro plugin uses `wbte_sc_bogo` as the discount type for both Buy-X-Get-X and Buy-X-Get-Y mechanics.
  - **Finding 2 — rebuild meta matches live byte-for-byte for all 18 audited fields:** `wbte_sc_bogo_type=wbte_sc_bogo_bxgx`, `_wbte_sc_bogo_min_qty=5`, `wbte_sc_bogo_product_categories=685,746` (Candle Refills + Large 50hr Candles), `wbte_sc_bogo_free_category_ids=685` (refills only), `wbte_sc_bogo_customer_gets_cheap_exp=customer_gets_cheapest`, `wbte_sc_bogo_apply_offer=apply_once`, `wbte_sc_bogo_code_condition=code_auto`, `_wt_make_auto_coupon=1`, `_wt_sc_user_roles=administrator,customer,wbte_sc_guest`, `individual_use=no`, `free_shipping=yes`, plus 6 others. Only diffs: `usage_count` (live=32 real customers, rebuild=25 test usages) and `_used_by` rows (different customer pools).
  - **Finding 3 — task brief live-ID `633033` is a draft on live:** the post still exists at `post_status=draft` (the OLD version of `6threfillfree`), replaced by published `643576` and never deleted. Five additional historical BOGO drafts on live (`637474 refillbonusbuy`, `634168 2NDCAR`, `643292`, `632569 WOMEN`) — all `draft`, NOT active.
  - **Finding 4 — task brief URL `/shop/candle-jar-refills-essential-oils/` is invalid on rebuild;** taxonomy uses `/product-category/candle-refill/` (term 685, the one targeted by the coupon) or `/product-category/candle-jar-refills/` (term 567). Documentation issue in the brief, not a config issue.
  - **Finding 5 — plugin name discrepancy:** task brief says "WooCommerce Smart Coupons" (StoreApps); actually installed on both live and rebuild is "WT Smart Coupon Pro 3.5.0" (WebToffee). These are different vendor products. Decision: keep WT (matches live).
  - **Action items resolved:** No replication needed (rebuild = live for the active coupon). No new BOGO Classic to create. `usage_count` left as-is (cosmetic, faithful to live behavior).
  - **Open flag (separate task):** `individual_use=no` on both sites contradicts Eunice's spec (`86eu34h84`, "NOT stackable with 10% coupon"). Same behavior on live, so out of scope here — file with @Eunice to clarify spec vs production.
  - **Deliverables on ClickUp:** Doc page `13256g-147738` ([Audit & Test Plan](https://app.clickup.com/36771024/docs/13256g-163678/13256g-147738)), 2 task comments with adjusted 4-test QA plan (Tests 2–5; Test 1 BOGO Classic skipped — verified non-existent), CHANGELOG page entry.
  - Files: `docs/86exemy5y-bogo-6th-refill-coupons.md` (created + updated). No DB or code changes to either site. (@Ridwan)

## [86exbzf96-followup] - 2026-04-30

### Changed
- **PDP Related/Recently-Viewed carousels — arrows are now visible-but-offset (not hidden), and the active dot is an elongated pill** (CU-86exbzf96, follow-up to the 2026-04-29 entry below).
  - Per user direction (Indonesian): "untuk arrow, kamu harus tampilkan lagi tapi posisinya offset, tidak di atas product card. untuk dot, khusus dot yang aktif dia bentuknya memanjang, dengan lebar 4x dari dot biasa. namun tingginya tetap sama".
  - **Arrows** — previously moved off-screen at `left: -9999px` and only used as programmatic click targets. Now positioned at `left: -56px` / `right: -56px` (sitting in the page gutter outside the card area) with `opacity: 1` overriding Blocksy's hover-only visibility. Users can click them directly and JS dot-clicks still drive them. Hidden under `@media (max-width: 767px)` since there is no gutter to offset into on mobile.
  - **Active dot** — replaced the previous `transform: scale(1.6)` ring style with an elongated pill: `width: 32px` (4× the 8px inactive width), `height` unchanged at 8px, `border-radius: 4px`. Inactive dots stay 8×8 circles. Width and border-radius transition smoothly between states.
  - Added `overflow: visible` on `.flexy-container` (defensive — Blocksy's default is already not-clipped, but a client could add it) so negative-offset arrows are never clipped.
  - Files: `assets/css/components/product-carousel-dots.css` (rewrote arrow + active-dot rules); `inc/recently-viewed.php` (added `.flexy-arrow-prev/next` markup using Blocksy's stock SVGs from `helpers.php:178-179` so the dot navigation has arrows to drive — Recently Viewed previously had none).
  - Bumped `BLOCKSY_CHILD_VERSION` 1.1.1 → 1.1.2.

- **Arrow icons swapped to 32px chevrons** (CU-86exbzf96, follow-up).
  - User asked for chevron icons sized 32px ("tolong diganti jadi chevron dengan size 32px"). Blocksy ships long-line arrows by default; replaced them with chevron-style glyphs.
  - Implementation: the inner SVG inside `.flexy-arrow-prev/next` is hidden via `display: none`, and a 32×32 chevron is drawn on the button's `::before` using `mask-image` of an inline white-stroked SVG polyline. The mask approach lets the chevron pick up `currentColor` so it inherits Blocksy's `--flexy-nav-arrow-color` / hover-color tokens (no hard-coded fill).
  - Button container resized from default 40×40 to 48×48 to leave breathing room around the larger 32px icon, and the `top` offset adjusted (`calc(50% - 24px)`) to keep vertical centering in the boxed view.
  - Scope is unchanged — only `.related.products.is-layout-slider` and `.bc-recently-viewed`. The Blocksy product gallery and any archive sliders keep their original long-arrow glyph.
  - Bumped `BLOCKSY_CHILD_VERSION` 1.1.2 → 1.1.3.

## [86exe3dcv] - 2026-04-29

### Changed
- **Move WT Smart Coupon Pro available-coupons block (`.wt_coupon_wrapper`) below `.coupon-code-form` on checkout** (CU-86exe3dcv)
  - Approach: JavaScript DOM **clone** in `custom/js/checkout-order-summary.js`. Earlier attempts (PHP hook swap, JS move) were rejected: the PHP swap produced duplicate wrappers because FC Pro renders the order summary in two places (sidebar + `before_checkout_steps` mobile collapsible) and the destination hook fires in both; the JS move worked initially but lost the wrapper after the first `updated_checkout` AJAX, because `#order_review` is replaced wholesale and the moved node was inside it.
  - Final implementation: keep the WT-rendered original at its server position, insert a `.bc-wt-coupon-clone` copy into the order summary after the visible `tr.coupon-code-form`, and re-clone after each `updated_checkout` event so the clone survives FC Pro fragment refreshes. Original wrapper is hidden via CSS to prevent the FOUC of seeing it briefly at the top of the page before JS runs.
  - Files: `custom/js/checkout-order-summary.js` (extended IIFE with `moveWtCouponWrapper()`); `custom/css/checkout-order-summary.css` (`body.woocommerce-checkout .wt_coupon_wrapper:not(.bc-wt-coupon-clone) { display: none !important }`).
  - WT plugin hook is left untouched (still `woocommerce_before_checkout_form` priority 10) — the JS just clones the rendered DOM node into the order summary on every render.

## [86exbzf96] - 2026-04-29

### Added
- New reusable component **product-carousel-dots** that replaces Blocksy's overlapping side arrows on the PDP "You May Also Like" (Related Products) and "Recently Viewed" carousels with bottom dot pagination.
  - `assets/css/components/product-carousel-dots.css` — moves `.flexy-arrow-prev/next` off-screen (`left: -9999px`, kept programmatically clickable), styles the new `.bc-carousel-dots` row.
  - `assets/js/product-carousel-dots.js` — injects `<ul class="bc-carousel-dots"><li>×N</li></ul>` next to `.flexy`. Computes dot count = `totalItems - visibleCols + 1` from the live `--flexy-item-width` CSS var, recomputed on `resize`. Click handler navigates by clicking the off-screen Flexy arrows `abs(targetIndex - currentIndex)` times. Pre-mounts Flexy on init via `container.forcedMount()` so arrow listeners are wired before the first click. Active dot synced via `blocksy:frontend:flexy:slide-change` event.
  - Wired in `inc/enqueue.php` under the `is_product()` branch only.

### Fixed
- **PDP Related/Recently-Viewed arrows overlap product cards** (CU-86exbzf96)
  - Issue: Flexy's prev/next arrow buttons sit absolutely 20px from the carousel edge and overlap the first/last visible product card image, covering the wishlist heart, badges, and hover state.
  - Reference site (mettahemp.com) drops the carousel entirely and uses a plain grid; per user direction we kept the carousel and added bottom dots instead.

### Implementation notes (the failed approaches and why they failed)
1. **First attempt:** used Blocksy's native `.flexy-pills[data-type='circle']` markup so the bundled Flexy library would manage clicks and active state. Result: when the user jumped more than one slide, Flexy crashed with `Uncaught TypeError: Cannot read properties of undefined (reading 'classList')` inside its draw loop. Root cause: Flexy's pill code does `pillsContainerSelector.children[previousCurrentIndex]` and assumes one pill per *slide-item* (gallery model — 8 items = 8 pills). Our multi-column product carousel needs `total - visibleCols + 1` pills (8 items, 4 visible = 5 pills). Once the internal `currentIndex` advanced past 4, `children[5..7]` was `undefined` and the carousel locked up. This is also why Blocksy's own related-products renderer ships arrows-only — pills don't fit the multi-column model.
2. **Second attempt:** custom click handler that called `inst.slideTo(targetIndex)`. Discovered while inspecting the Flexy bundle that the `Flexy` class only exposes `constructor`, `destroy`, `refreshActivation`, `render`, `retrieveSliderAttributes`, `scheduleSliderRecalculation` — there is no `slideTo` method. The call was a silent no-op; the only navigation that happened was Flexy's native pill handler firing alongside, which produced the wrong-direction crash from #1.
3. **Final approach:** rename the dots container to `.bc-carousel-dots` (NOT `.flexy-pills`) so Flexy's pill code early-outs (`if (!options.pillsContainerSelector) return`). Navigate by programmatically clicking the off-screen Flexy arrow buttons, which Flexy *does* wire up correctly. No more crashes; multi-step jumps work.

### Notes
- Bumped `BLOCKSY_CHILD_VERSION` to `1.1.1` in `functions.php`.
- Pattern doc: `docs/patterns/product-carousel-dots.md`.

## [86exbd8gx-followup-2] - 2026-04-29
### Fixed
- Mini cart Shipping row now correctly reverts from "Free" to "Calculated at checkout" when items are removed and the cart drops back below the free-shipping threshold. It also now agrees with Blocksy's progress-bar banner in every cart state (above, below, exactly-at the threshold).

### Why
QA flagged a state-machine bug: after qualifying for free shipping then removing items, the Shipping row stayed pinned at "Free" while the Blocksy banner correctly showed "Add $X more". Two contradictions in one drawer was worse than the original problem we set out to fix.

### Root cause
Two mismatches at once:
1. The previous helper matched any `cost === 0` rate as "Free". On this site that included Local Pickup (Australia zone) — so even an empty-of-free-shipping cart returned "Free" because Local Pickup is always $0.
2. The previous helper read WC's zone `min_amount` (Australia zone = $75), but Blocksy reads from `theme_mod woo_count_progress_amount` (set to $100 on this site). So at $88 cart, WC said free shipping was available but Blocksy said "Add $12 more" — and the row sided with WC, contradicting the banner directly above it.

### Implementation
- `inc/woocommerce.php` — `bc_mini_cart_shipping_value()` now mirrors Blocksy Pro's `shipping-progress` feature.php logic exactly: reads `woo_count_method`, `woo_custom_count_criteria`, `woo_count_progress_amount`/`woo_count_progress_items`, applies `woo_count_with_discount` coupon adjustment, and supports both `'custom'` (fixed limit) and `'woo'` (zone min_amount) modes. Returns "Free" iff `total >= limit` OR a `get_free_shipping()` coupon is applied — same conditions Blocksy uses to flip the banner to "Congratulations!".
- No longer walks WC()->shipping() rates — that path was the source of the false-Free on $0 pickup rates and the Blocksy/WC zone disagreement.

### Verified
| Cart | Blocksy banner | Shipping row | OK? |
|------|---------------|--------------|-----|
| $44  | "Add $56 more" | Calculated at checkout | ✓ |
| $124 | "Congrats! Free shipping 🎉" | Free | ✓ |
| $80 (after qty decrement from $120) | "Add $20 more" | Calculated at checkout | ✓ |

Screenshots: `cu-86exbd8gx-shipping-below-threshold-final.png`, `cu-86exbd8gx-shipping-drop-below-final.png`.

### Backups
- `inc/woocommerce.php.bak-20260428-shipping-fix`

### Note for future devs
If the Customizer setting "Cart > Shipping Progress > Count Method" is ever switched from `custom` to `woo`, this function automatically picks up the change (it reads the same theme mod Blocksy reads). No code change needed.

## [86exbd8gx-followup] - 2026-04-29
### Fixed
- Mini cart Shipping row now shows "Free" when the cart qualifies for free shipping (matches Blocksy's progress-bar messaging "Congratulations! You got free shipping 🎉"). Previously hard-coded to "Calculated at checkout" which contradicted the green bar.

### Why
QA flagged the inconsistency: the Blocksy free-shipping progress bar declared the customer had earned free shipping, but our Shipping row directly below said "Calculated at checkout". Customers would either dismiss the green bar as marketing noise or assume the rate was about to change. Showing "Free" in both spots removes the cognitive dissonance.

### Implementation
- `inc/woocommerce.php` — added `bc_mini_cart_shipping_value()` helper. Calls `WC()->shipping()->calculate_shipping( $cart->get_shipping_packages() )` to recalculate rates for the current cart, then walks `WC()->shipping()->get_packages()` looking for any rate where `method_id === 'free_shipping'` OR `cost === 0`. Returns "Free" if found, otherwise falls back to "Calculated at checkout".
- `bc_render_mini_cart_totals_section()` now uses this helper for the Shipping row value.

### Performance note
We force a shipping calculation per mini cart fragment render. WC caches the result in the cart session so subsequent fragment fetches in the same request don't recompute. Still — if a future site has a slow shipping plugin (the AusPost plugin used here is one example), this adds latency to every cart-fragments AJAX call. Watch the slow-query log if you start seeing wc-ajax timeouts.

### Backups
- `inc/woocommerce.php.bak-20260429-002000`

## [86exbd8kg] - 2026-04-29
### Changed
- Suggested Products carousel in mini cart + wishlist drawers now feels more compact: title clamped to 2 lines (was wrapping 3+ on long names), title 13px / price 12px, tighter module-title spacing. Image keeps its native full-column-width square layout — `object-fit: contain` so source product photos never crop top/bottom.

### Why
QA flagged the section as visually too large making the drawer bottom-heavy. Root cause was long product titles wrapping 3+ lines (e.g. "All Reed Diffuser Refills 130mls with New Reed Sticks") not the image itself. Fixing the title with `-webkit-line-clamp: 2` shaved ~14px per card; the smaller fonts + tighter heading margin removed another ~10–15px. Image stays full-width square per Figma 684:85959 reference.

### Iterations during this fix (for posterity — explains the diff if you bisect)
1. **First attempt:** capped image at `max-height: 140px` with `object-fit: cover`. This visibly cropped top/bottom of square candle photos (lid + holder cut off). Reverted.
2. **Second attempt:** capped image at `max-width: 140px` with `object-fit: contain`. Image stayed un-cropped but became smaller-than-card-width with whitespace, which made cards feel inconsistent with native Blocksy layout. Reverted.
3. **Final (this commit):** drop both width and height caps. Keep full-column-width square via `aspect-ratio: 1/1`. Use `object-fit: contain` so any non-square source photo never crops. Visual-weight reduction comes purely from title clamp + smaller fonts.

### Selectors
Both drawers (`#woo-cart-panel`, `#woo-wishlist-panel`) and both render paths covered in one block — `[class*="ct-suggested-products"]` matches Blocksy's native `.ct-suggested-products--mini-cart` (state 1) AND our renamed `bc-*-suggested-grid ct-suggested-products` two-class wrappers (states 2–7) — see `docs/patterns/drawer-suggested-products.md` for the 7-state matrix.

### Verified at 320 / 375 / 768 / 1400 / 1440
Card height dropped from 295 → 281 (≈5%), but visually feels more balanced because the title block is the same height regardless of product name length. No image cropping in any state. Screenshots: `cu-86exbd8kg-{minicart,wishlist}-final-*.png` in repo root.

### Backups
- `assets/css/components/offcanvas.css.bak-20260429-001500`

## [86exbd8gx] - 2026-04-28
### Added
- Mini cart drawer now shows a totals breakdown above the Checkout button (Shipping: Calculated at checkout, Order Total: $X). Matches the Austin Natural Mattress reference layout (Image #13). Auto-updates on qty change via cart-fragments AJAX (no extra JS needed — function fires inside `.widget_shopping_cart_content` which is a registered cart fragment).

### Changed
- `inc/woocommerce.php` — appended `bc_render_mini_cart_totals_section()` hooked to `woocommerce_widget_shopping_cart_before_buttons` (priority 30, runs after Blocksy's shipping progress bar at priority 10–20). Renders only when cart is non-empty. Toggleable via `BC_FEATURE_MINI_CART_TOTALS` (default true) so a client PHP can disable.
- `assets/css/components/offcanvas.css` — appended styling for `.bc-mini-cart-totals` block: 12px top padding + dashed border-top, flex space-between rows, Order Total in 16px semibold with its own divider above for visual prominence.

### Why
Native Blocksy + WooCommerce mini cart shows only the Subtotal row before the Checkout button. Per Figma 684:85959 reference (parent off-canvas spec) and the Austin Natural Mattress reference layout, the drawer needs a clearer breakdown so customers see "Shipping: Calculated at checkout" + "Order Total" before clicking Checkout. Reduces surprise-cost abandonment per Baymard's checkout-transparency research.

### Backups
- `inc/woocommerce.php.bak-20260428-234500`

## [86exbd8en] - 2026-04-28
### Fixed
- Mini cart Checkout button now spans the full content width of the drawer at all breakpoints (320 / 375 / 768 / 1440 / 2560).

### Why
Native Blocksy ships `.woocommerce-mini-cart__buttons` with `padding: 0 24px 24px` AND `display: flex; gap: 8px`. The wrap already sits inside `.ct-panel-content-inner` which has its own 24px (mobile: 16px) horizontal padding — double padding made the button render at ~80% drawer width.

### Fix
- `assets/css/components/offcanvas.css` — appended a mini-cart-scoped block that removes the wrap's horizontal padding, switches the wrap to vertical stack with 8px gap (so View Cart + Checkout each get full width when both visible), and forces `width: 100%` on the buttons. Selectors target both `#woo-cart-panel` and `.woocommerce-mini-cart` so the rule survives cart-fragments AJAX re-renders.

### Verified
Button width at each breakpoint matches drawer content area exactly (inner_width − 2 × content_padding):
- 320 → 288 inner / 256 btn (16px padding)
- 375 → 338 inner / 306 btn (16px padding)
- 1440 → 500 inner / 452 btn (24px padding)
- 2560 → 500 inner / 452 btn (drawer width capped)

`href` = `/checkout` (Section 1 functionality intact).

## [86exbd883-v5] - 2026-04-28
### Fixed
- Wishlist drawer prev/next arrows now slide the suggested-products carousel (Image #12 broken state). Panel stays open during arrow interaction; click on dim backdrop still closes it normally.

### Two root causes
1. Our `wishlist-offcanvas.js` registered a CAPTURE-phase document click listener that called `e.stopImmediatePropagation()` on arrow clicks — this fired BEFORE Blocksy's flexy.js target-phase arrow handler, killing the carousel slide.
2. After we removed the capture-phase intercept and let flexy fire, Blocksy's `ct:overlay:handle-click` clickOutside listener treated arrow clicks as outside-the-panel and closed the drawer (probably because the carousel's flexy items get translated outside the panel rect, breaking Blocksy's closest()-based outside detection).

### Fix
- `assets/js/wishlist-offcanvas.js` — removed the arrow-click interception block in the capture-phase listener (let flexy.js handle natively); changed the panel-open call to `clickOutside: false` so Blocksy doesn't bind its own close listener; added our own click-outside listener bound once via `bindClickOutsideOnce()` that uses `closest('.ct-panel-inner')` for accurate inside/outside detection. Also ignores clicks on `.ct-header-wishlist` to prevent the open trigger from immediately closing the drawer.

### Backups
- `assets/js/wishlist-offcanvas.js.bak-20260428-211800`

### Verified
Empty wishlist drawer state — clicked next arrow, items slid by `-468px` (one full page in 2-column boxed mode); clicked dim backdrop, panel closed with `active` class removed. Same flow works for guest and logged-in empty states.

## [86exbd883-v4] - 2026-04-28
### Fixed
- Mini cart line-item qty stepper now renders as a clean horizontal `[-] [1] [+] × $price` row (Image #11), matching the cart page styling. Removed the "Qty:" label that was leaking from the product page into the mini cart.

### Why this happened
1. `inc/woocommerce.php` registers `woocommerce_before_quantity_input_field` (gated by `is_product()`) which emits `<span class="bc-qty-label">Qty:</span>`. The hook fires on EVERY qty input on the page — including the mini cart line item — so the label leaked into the drawer when opened from a product page.
2. Blocksy's mini cart wraps the qty input in `.ct-product-actions`, but the existing horizontal-stepper styling in `clients/byronbay/byronbay.css` only targets `.ct-cart-actions` (cart page). Without those rules, Blocksy's default `.quantity[data-type="type-2"]` styling positions `.ct-increase`/`.ct-decrease` as overlays floating inside the input — broken UX.

### Fix
- `assets/css/components/offcanvas.css` — appended a mini-cart-scoped block (`#woo-cart-panel`, `.woocommerce-mini-cart`) that:
  - Hides `.bc-qty-label` inside the drawer.
  - Mirrors the `.ct-cart-actions > .quantity[data-type="type-2"]` horizontal stepper rules under `.ct-product-actions > .quantity[data-type="type-2"]`.
  - Adds typographic `−` / `+` glyphs on the buttons.

### Note for future
The horizontal stepper rules are now in TWO places: `clients/byronbay/byronbay.css` (cart page, `.ct-cart-actions` scope) and `assets/css/components/offcanvas.css` (mini cart, `.ct-product-actions` scope). When Blocksy updates its qty stepper or the customizer setting changes, both blocks must stay in sync. Documented as TODO in code comment.

## [86exbd883-v3] - 2026-04-28
### Fixed
- Suggested Products prev/next arrows now work on all 7 drawer states. Click `<` / `>` slides the carousel exactly like Blocksy native cart-with-items rendering (matrix transform `-468px` per click in 2-column boxed mode).

### Why
Blocksy's `flexy.js` (theme bundle) binds prev/next click handlers via:
```js
const maybeSuggested = sliderEl.closest('[class*="ct-suggested-products"]');
if (maybeSuggested) {
    leftArrow = maybeSuggested.querySelector('.ct-arrow-prev');
    rightArrow = maybeSuggested.querySelector('.ct-arrow-next');
}
```
Our previous wrapper class `bc-minicart-suggested-grid` did NOT contain the substring `ct-suggested-products`, so flexy couldn't find the arrows from within the slider. Items rendered correctly (because the CSS shim mirrored the column rules) but arrows were inert (decoration-only).

### Fix
`inc/helpers.php` — the str_replace now produces `bc-minicart-suggested-grid ct-suggested-products` (and `bc-wishlist-suggested-grid ct-suggested-products` for the wishlist drawer). Two classes on one element:
- `bc-minicart-suggested-grid` — our cart-fragments-safe namespace
- `ct-suggested-products` — Blocksy's substring without the `--mini-cart` suffix

### How this stays safe
- Cart-fragments wipe selector: `[class*="ct-suggested-products--mini-cart"]` — REQUIRES the `--mini-cart` substring; our wrapper has only `ct-suggested-products` (no suffix), so it does NOT match. Verified: applied `el.outerHTML = newFragmentHtml` for every fragment selector, our grid survived.
- Flexy.js arrow lookup: `closest('[class*="ct-suggested-products"]')` — substring match, our wrapper has `ct-suggested-products` so it MATCHES.
- Customizer typography rules `[class*="ct-suggested-products"] .ct-module-title` etc — substring match, also applies. (LAYER 8 v1/v2 shim rules are still kept as belt-and-suspenders, but most are now redundant.)

### Verified
Empty mini cart state, hover next-arrow → click — items slid `956,1190,1424,1658` → `722,956,1190,1424`. Same translate as native cart-with-items state.

### Bonus discovery
Flexy lazy-mounts on first `mouseover`; programmatic `.click()` without prior hover does nothing. Real users hover before clicking, so no UX impact — but the wishlist sentinel JS test was passing arrows but actually testing `mouseover` separately. Documented in code architecture memory.

## [86exbd883-v2] - 2026-04-28
### Fixed
- Suggested Products heading and product card layout now match Blocksy native (Image #8) byte-for-byte. Heading is "SUGGESTED PRODUCTS" UPPERCASE 12px 700 with arrows on the right of the same row; product titles and prices stack vertically inside each card (no more "Reed Sticks$33.00" run-together inline display).

### Why this was needed
Image #7 vs Image #8 audit (2026-04-28 evening) found three Blocksy CSS rules that the previous LAYER 8 v1 shim missed:
- `[class*="ct-suggested-products"] .ct-module-title { display: flex; justify-content: space-between; ... font-size: 12px; font-weight: 700; text-transform: uppercase; }` — the heading row layout
- `[class*="ct-suggested-products"] section { display: flex; flex-direction: column; align-items: flex-start; }` — the unnamed `<section>` wrapper that stacks title + price vertically
- `[class*="ct-suggested-products"] [data-products="block"] .ct-media-container { margin-bottom: 15px; }` — image bottom spacing

All three target `[class*="ct-suggested-products"]` (substring match) which our renamed `bc-minicart-suggested-grid` / `bc-wishlist-suggested-grid` doesn't match. LAYER 8 v2 mirrors them under our renamed wrappers.

### Verified
Computed CSS values for renamed empty-cart rendering now match native cart-with-item rendering exactly (.ct-module-title display: flex / justifyContent: space-between / textTransform: uppercase / fontSize: 12px / fontWeight: 700 / marginBottom: 15px; flexy-item > section display: flex / flexDirection: column; .ct-product-title display: block; .price display: block).

### Changed
- `assets/css/components/wishlist-offcanvas.css` — appended LAYER 8 v2 block (3 new rules above) to the existing LAYER 8 shim.

## [86exbd883] - 2026-04-28
### Fixed
- All 7 drawer states (mini cart + wishlist; with/without items; guest/logged-in) now render IDENTICALLY to Image #1 source-of-truth (Blocksy native cart with items): single "Suggested Products" heading + prev/next arrows + 2-column flexy carousel. No more outer "Recently Viewed" / "Your Favourites" / "Popular Right Now" `<h3>` labels stacking above the carousel.

### Changed
- `inc/mini-cart-empty.php` — collapsed three separate sections (recently viewed, wishlist favourites, bestsellers) into ONE merged carousel call. IDs are merged in priority order (recently-viewed first, then deduped wishlist) and sliced to 4. Empty merged list falls through to the helper's bestsellers fallback. Removed `<h3 class="bc-empty-cart-section-title">` emissions and `<div class="bc-empty-cart-section">` wrappers entirely. Updated stale docblock that claimed flexy hooks were stripped (no longer true after 2026-04-28 morning revert).
- `inc/helpers.php` — added 1-hour transient caching to `bc_resolve_suggested_product_ids()` bestsellers fallback. Cache key: `bc_suggested_bestsellers_4`. Busted automatically on `save_post_product` and `woocommerce_product_set_stock` so stock changes don't show stale carousels.
- `assets/js/wishlist-flexy-sentinel.js` — reframed header comment as LAYER 7 runtime visibility sentinel (post-Blocksy-update QA tool). Previous comment claimed "flexy JS doesn't initialize inside our custom panel" — that was wrong; `flexy.min.js` does auto-init via DOMContentLoaded. Implementation untouched.
- `assets/css/components/wishlist-offcanvas.css` — appended LAYER 8 column/typography shim. Mirrors Blocksy's customizer-driven CSS (`--grid-columns-width: calc(100% / 2)`, typography vars, image radius, slider arrow size, items-3+-collapse-when-static) under our renamed `bc-minicart-suggested-grid` / `bc-wishlist-suggested-grid` wrappers. Necessary because the cart-fragments-safe class rename strips Blocksy's own CSS targeting `.ct-suggested-products--mini-cart`.

### Why this matters
The class rename in the shared helper escapes WooCommerce's cart-fragments AJAX wipe (`[class*="ct-suggested-products--mini-cart"]`), but Blocksy's customizer-derived inline stylesheet only targets the original class. Without the LAYER 8 CSS shim, items render at `flex: 0 0 100%` (1-column) and use default theme typography. The shim is the missing link that gives all 7 drawer states visual parity with the Blocksy-native "mini cart with items" state (Image #1).

### Architecture
Memory file: `~/.claude/projects/-Users-jarutosurano-GitHub--claude/memory/blocksy-drawer-suggested-products-architecture.md` documents the 7-state matrix and the rule "DO NOT strip flexy hooks". This entry adds LAYER 8 (column/typography shim) to the bulletproofing strategy already documented (LAYERS 1-7).


## [86exbz9aq] - 2026-04-28
### Added
- New file `assets/css/components/breadcrumbs.css` — at `max-width: 689px`, the `.ct-breadcrumbs` wrapper becomes a single-line, horizontally-scrollable element with the scrollbar hidden. Both `flex-wrap: nowrap` and `white-space: nowrap` are set so the rule works whether Blocksy renders the wrapper as flex or block. Touch-momentum scrolling enabled via `-webkit-overflow-scrolling: touch`. No layout change at viewports ≥ 690 px.

### Changed
- `inc/enqueue.php` — registered the new `breadcrumbs` component as a globally-loaded stylesheet (next to `offcanvas` and `wishlist-offcanvas`, lines ~123-128). Reuses the existing `blocksy_child_enqueue_component()` helper so cache-busting via `filemtime()` is automatic.

### Task
- ClickUp: [#86exbz9aq - PDP: breadcrumb with the long title, please enable horizontal scroll refer to mettahemp project](https://app.clickup.com/t/86exbz9aq)

## [86exd0ugz] - 2026-04-28
### Added
- New file `assets/js/checkout-error-scroll.js` — vanilla IIFE that auto-scrolls the checkout page to the first error notice (or first invalid field as fallback) on `DOMContentLoaded` and on the `checkout_error` jQuery event. Honors `prefers-reduced-motion`, accounts for sticky-header offset via `--header-sticky-height`, and moves focus to the error region for screen-reader users.

### Changed
- `inc/enqueue.php` — registered `blocksy-child-checkout-error-scroll` inside the existing `is_checkout()` branch (lines 83-97), footer-loaded, with `filemtime()` cache-busting. Pattern matches `hero-slider.js` enqueue.

### Task
- ClickUp: [#86exd0ugz - Checkout Page: auto-scroll to error message](https://app.clickup.com/t/86exd0ugz)
- Doc: `docs/86exd0ugz-checkout-error-scroll.md`

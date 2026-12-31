# Design Decision Log — Conversion-focused storefront

Scope: React storefront on `feature/storefront-redesign`. This log records choices not explicitly prescribed by the brief. Existing brand, product records, photography, and Persian copy are retained.

| Area | Chosen decision | Why | Alternatives considered | Trade-off |
|---|---|---|---|---|
| Visual direction | Restrained editorial commerce UI using the existing burgundy/teal identity | Keeps the handmade-goods character while making product information easier to scan | Bright marketplace palette; luxury black/gold; neutral monochrome | Less visual novelty, more continuity and clarity |
| Homepage trust | Put three existing value propositions directly below the hero | Trust signals should appear before the shopper scrolls deep into the page | Keep all assurances in the footer; add a large trust banner | More visible reassurance without a large promotional block |
| Hero | Retain the existing three-slide hero, simplify its presentation | Preserves existing brand content and category routes | Static hero; full-bleed campaign image; remove hero | Keeps discovery breadth, but slider content is not immediately simultaneous |
| Category navigation | Use a compact 12-column grid with image-led category tiles | Supports quick scanning and scales as categories are added | Horizontal carousel; text-only list; oversized tiles | More categories visible on desktop; tiles become smaller on narrow screens |
| Product card CTA | Keep quick add-to-cart and add a clear product-detail link | Supports both decisive buyers and shoppers who compare before buying | One full-width add button; entire card clickable only; quick-add only | Slightly more card UI in exchange for two clear shopping paths |
| Availability copy | Show stock-aware messaging using the actual stock field | Adds useful purchase context without fabricated scarcity | Hide availability; generic “in stock”; numeric stock count on every card | Low-stock notice is useful but may change as inventory changes |
| Pricing | Keep toman formatting and make price the strongest card metadata | Matches local shopper expectations and comparison behavior | Smaller price; price badge; discount treatment | Clearer comparison; no unsupported discount claims |
| Product reviews/specifications | Do not add review stars or specifications absent from the API | Avoids inventing trust signals or product facts | Placeholder ratings; static sample reviews; inferred specs | Fewer persuasion elements until real data is available |
| Motion | Use short hover/focus transitions and honor reduced-motion preferences | Feedback without distracting from product discovery | Scroll reveals; parallax; animated card entrances | More restrained visual character and lower motion load |
| Responsive catalog | Four cards per row on wide desktop, three on tablet, two on mobile | Balances scanability and image size | One/two/three fixed columns; horizontal product carousel | Grid remains predictable and supports browsing |
| Checkout | Preserve the existing address-first, single primary payment action | Existing flow is already direct; visual redesign should not alter order/payment behavior | Multi-step wizard; guest checkout; collapsible summary | No backend/API behavior change; larger flow changes require separate product decisions |
| Color accessibility | Use dark text, visible borders, and a teal focus indicator on light surfaces | Supports readable product metadata and keyboard navigation | Low-contrast muted labels; color-only state cues | Slightly stronger UI contrast, with less decorative subtlety |

## Implementation boundaries
- No product names, prices, photos, inventory, or category content were invented.
- No fake ratings, reviews, discount percentages, delivery promises, or guarantees were added.
- No API contract, cart behavior, authentication, or payment flow was intentionally changed.
- WCAG AA contrast and responsive behavior still require automated and manual browser testing before claiming full conformance.


## Product photography presentation — 2026-12-31
- **Decision:** Apply a restrained charcoal studio / dark-stone presentation stage behind product photography on listing cards and the product detail gallery.
- **Preservation rule:** Keep original image URLs and source files unchanged. Do not apply CSS filters, color overlays, opacity, blend modes, AI regeneration, or cropping that discards product edges. Use `object-fit: contain` so the full original product image remains visible.
- **Why:** This adds a consistent premium advertising frame without changing the product's actual color, texture, finish, or details.
- **Alternatives considered:** Replace source files with generated ad shots (not safe to bulk-apply without reviewing each source image); use a light neutral studio (less cinematic); use `cover` cropping (risks cutting off product details); add color grading (violates image fidelity).
- **Limitation:** Existing opaque photo backgrounds remain part of the original photo; this presentation layer does not remove backgrounds or synthesize a new scene inside the photograph. True per-image compositing requires processing and reviewing each original image separately.


## Handmade editorial redesign — 2026-12-31
- **Reference direction:** Translate the supplied Dribbble shot into a warm editorial craft storefront: parchment background (#FDFBF7), near-black ink (#0F0A07), earthy brown (#63503A / #864E1C), muted stone (#B7AF9E), rust (#AC4E2A), and restrained antique gold (#B49A63).
- **Hero:** Use an existing category photograph as the atmospheric full-bleed image, with a dark readable overlay and Persian editorial headline. This avoids introducing unlicensed or unrelated stock imagery.
- **Discovery:** Replace the previous slider-first homepage rhythm with image-led category shortcuts and three featured category collections, all driven by the existing categories API.
- **Story and process:** Add concise brand storytelling and a three-step shopping explanation. These describe the current storefront journey; they do not claim specific artisan biographies or production certifications.
- **Products:** Keep live product API data, existing ProductCard behavior, actual stock state, original image URLs, prices, and add-to-cart flow. No sample reviews, ratings, discount labels, or fabricated products.
- **Trust and support:** Reframe existing payment, packaging, support, and authenticity messaging as a restrained benefits strip. FAQ answers point to existing account/order and product routes.
- **Alternatives considered:** Keep the carousel hero; build a testimonial carousel; add an Instagram feed; add a newsletter form; replace product photography with generated scenes. Chosen design omits fake testimonials, nonfunctional social/newsletter widgets, and synthetic product imagery.
- **Trade-off:** This is a visual translation, not a pixel-identical copy of the Dribbble image. Dynamic sections depend on the real categories/products API; if category photos are missing, category tiles fall back to existing category icons.


## Progressive motion direction — 2026-12-31
- **Decision:** Use a staged hero entrance and viewport-triggered reveals for major homepage sections and repeated content. Items stagger by order instead of animating as one block.
- **Motion language:** Soft upward reveal, restrained image settle/zoom, and short tactile hover feedback. IntersectionObserver unobserves each element after its first reveal to avoid repeated motion while scrolling.
- **Accessibility/performance:** Respect `prefers-reduced-motion`; reveal immediately when reduced motion is requested or IntersectionObserver is unavailable. No scroll hijacking, autoplay video, cursor effects, or perpetual animation.
- **Alternatives considered:** Animate every element continuously; use parallax; reveal only whole sections; use large spring/bounce transitions. The chosen approach keeps the interface lively without competing with product imagery or slowing browsing.
- **Trade-off:** Content is initially hidden until the observer reveals it; this depends on client-side JavaScript. Reduced-motion and unsupported-browser fallback make content visible immediately.


## CozyLoops × Atelier × Forma direction — 2026-12-31
- **Branch:** `feature/cozyloops-modern-storefront`, created from `feature/storefront-redesign`; this experiment is isolated and does not overwrite the previous branch.
- **Visual system:** Hybrid editorial boutique: warm mineral neutrals and terracotta accents from the existing handmade identity, oversized Persian typography, asymmetrical image composition, restrained circular maker seal, and modular collection blocks.
- **Hero:** Replace the full-bleed banner with a split editorial/Bento hero. Pair the live category imagery with a smaller secondary image tile; the composition deliberately leaves negative space around the headline.
- **Discovery:** Keep real category data and routes, but use compact image tiles and an asymmetric collection grid instead of uniform marketplace rows.
- **Motion:** Preserve staged entrance and scroll reveals; add slow image-scale transitions and tactile card hover. No autoplay, scroll hijacking, or continuous decorative motion. Reduced-motion remains respected.
- **Commerce boundary:** Product API, ProductCard, price, stock, cart, account, and checkout behavior remain unchanged. Only presentation/layout changes.
- **Alternatives considered:** All-dark luxury storefront (too heavy for craft imagery); bright marketplace cards (too generic); full-screen video/parallax (unnecessary distraction and performance cost). The selected approach balances editorial storytelling and fast product discovery.
- **Trade-off:** The visual hero and collection tiles use available category images. If category imagery is sparse, the composition may have less visual variety; no fabricated products or photography are introduced.


## Handix storefront recreation — 2026-12-31
- **Reference:** Handix — Handicraft & Handmade Store HTML Template. The implementation follows the live demo's homepage sequence and visual grammar: dark utility strip, centered search/header, category navigation, full-width artisan hero, category tiles, paired promotional banners, product rows, seasonal collection mosaics, editorial story, trust strip, FAQ, and closing CTA.
- **Branch:** Implemented on `feature/cozyloops-modern-storefront`; the previous redesign branch remains separate.
- **Visual translation:** Warm ivory surfaces, walnut/charcoal navigation, muted terracotta and antique-gold accents, full-bleed photographic hero, square image tiles, compact product cards, and editorial promotional panels. RTL and Persian copy are retained.
- **Data integrity:** Hero and category imagery are sourced from existing category records; product cards use the live `/products` API and existing `ProductCard` component. Product prices, stock, image URLs, cart actions, login, and checkout are not replaced with demo content.
- **No fabricated content:** The demo includes sale percentages, customer testimonials, blog posts, and shipping claims. Those were not copied as factual claims because the current API/content does not provide verified discounts, testimonials, blog entries, or delivery SLAs. The visual space is instead used for neutral editorial storytelling, real products, FAQ, and existing trust/payment/packaging messaging.
- **Commerce pages:** Existing React routes continue to serve product listing/details, cart, checkout, login/register, account orders, payment result, and admin. The Handix visual treatment is applied to the storefront shell and homepage; this does not import the proprietary Bootstrap HTML source or its excluded preview photography.
- **Alternatives considered:** Purchase and integrate the original HTML template (would require its licensed files and porting its static HTML/Bootstrap/jQuery behavior into React); retain the CozyLoops Bento composition (less faithful to Handix); copy demo claims/assets (not supported by current store data or license). Chosen approach recreates the layout in the existing React architecture.
- **Trade-off:** This is a close structural/visual recreation, not a byte-for-byte or pixel-identical copy of the commercial template. The actual demo uses its own licensed assets and original HTML/CSS; matching those exactly requires the purchased template package and assets.

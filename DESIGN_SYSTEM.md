# Design system and UX specification

## Experience principles
- Keep discovery, comparison, and purchase actions visually distinct.
- Reveal secondary navigation and detail on demand.
- Preserve Persian RTL, existing brand assets, product data, and API contracts.
- Never invent ratings, reviews, discounts, shipping estimates, or specifications.

## Core user journeys
1. Discover: homepage → category/search → listing.
2. Compare: listing → sort/filter → product detail → gallery, description, price, stock.
3. Purchase: add to cart → review quantities/total → checkout → delivery address → payment provider.
4. Returning customer: sign in → orders → order/payment follow-up.
5. Admin: authenticated admin → admin workspace; unauthorized users are redirected.

## Progressive disclosure
- Category navigation expands only when requested.
- Listing emphasizes selected category/search and sorting.
- Product detail separates gallery, description, and purchase panel.
- Checkout presents saved addresses before the add-address form.

## Design tokens
| Group | Rule |
|---|---|
| Spacing | 4px base; 8px rhythm; 12/16/24/32/48/64px scale |
| Typography | 12px helper, 14px secondary, 16px body, 20px section, responsive page headings |
| Surfaces | White content surfaces, subtle neutral backgrounds, thin separators |
| Brand actions | Existing burgundy primary; teal secondary/focus |
| Radius | 8px controls; 12px panels |
| Motion | 140–200ms feedback; reduced-motion override |
| Layout | 12-column desktop; 3–4 catalog columns desktop/tablet; 2 mobile |

## Component states
- Buttons: default, hover, active, focus-visible, disabled, busy.
- Inputs: default, focus, invalid, disabled.
- Navigation: default, current route, expanded/collapsed.
- Product cards: default, hover, low-stock, sold-out, skeleton.
- Async regions: loading, loaded, empty, recoverable error.
- Cart/checkout: empty, quantity update, address selected/created, payment busy/error.

## Accessibility baseline
- Skip link and semantic header/nav/main/footer landmarks.
- Visible keyboard focus.
- Expandable category menu exposes expanded state and controlled region.
- Accessible names for controls and status feedback.
- Reduced-motion support; state not communicated by color alone.

## Responsive behavior
- Desktop: full header/search and multi-column catalog.
- Tablet: compact header and three-column grid.
- Mobile: full-width search, horizontally scrollable primary nav, two-column grid, stacked catalog and checkout.

## Validation still required
Before claiming WCAG 2.2 AA: measure contrast for all states, keyboard-only flow, screen-reader checks, 200% zoom/reflow, touch-target audit, responsive browser tests. Run production build, lint, and end-to-end purchase tests.

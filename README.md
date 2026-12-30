# Bixpurr Studio — Selected Web Concepts

A set of independent fictional business website concepts for Jaipur, built as static, no-install websites. Four prior designs were replaced in place; the fifth is a new industrial B2B demonstration. All existing page URLs are retained.

**Live:** https://bhoomik-codes.github.io/jaipur-business-concepts/

| Concept | Entry point | Principal interaction |
|---|---|---|
| Aravali Learning | academy.html | Personalised study path, practice question, counselling preview |
| Pink Courtyard | hotel.html | Stay date/guest estimate, itinerary and room exploration |
| Meher Jewels | jewels.html | Collection filter, product quick view, saved collection, consultation preview |
| Amber Estates | homes.html | Filtered property discovery, shortlist, floor-plan dossiers and viewing brief |
| Fieldline Works | industrial.html | Interactive material journey, equipment shortlist and project brief preview |

## Design

Each microsite has its own design and CSS/JS; they do not use a common page template or runtime framework. Bixpurr Studio's portfolio index links to all five. Views are mobile-first and use keyboard-friendly navigation, native form controls and dialog behaviours, reduced motion, locally hosted fonts and optimised media.

Inspiration was researched from:
- [Siteinspire education](https://www.siteinspire.com/websites/category/education), [Khan Academy learner navigation](https://www.khanacademy.org/resources/students/resources-for-students/a/getting-started-with-khan-academy), and [Brilliant](https://brilliant.org/) — approachable educational interaction and hierarchy.
- [Siteinspire hotel and venues](https://www.siteinspire.com/websites/category/hotels-and-venues), [Siteinspire travel](https://www.siteinspire.com/websites/category/travel), and [The Johri Jaipur](https://www.thejohrijaipur.com/about/) — place-led boutique hospitality storytelling.
- [The Modern House](https://themodernhouse.com/) and [Siteinspire property](https://www.siteinspire.com/websites/category/property) — architecture-led editorial design and practical discovery.
- [OBERIG case study](https://www.annapolishchuk.com/oberig), [Mejuri collection](https://mejuri.com/collections/shop-all), and [CaratLane collections](https://www.caratlane.com/page/collections) — editorial luxury and usable collection browsing.
- [Awwwards](https://www.awwwards.com/) and [Land-book](https://land-book.com/) — portfolio and landing-page art direction.

These are design references, not cloned templates or copied source code. Locally hosted OFL fonts include their license files. The original repository's existing photographs are reused as illustrative concept assets and optimized to WebP; newly generated concept imagery shows fictional places, objects and machinery. No claim is made that any image shows a real client business.

## Run locally

From this directory:

```sh
python -m http.server 8000
```

Open `http://localhost:8000/`. GitHub Pages serves the repository's static HTML and assets, no build step required.

## Boundaries

These sites do not represent real businesses, accept payments, submit enquiries or create bookings. Forms generate local previews; stored shortlists stay in the current browser. The industrial workflow and property plans are illustrations, not technical specifications. No personal information is transmitted by the demos. For production, a client would need to approve branding, factual content, inventory/availability, lawful analytics and an actual secure enquiry backend.

### Mobile polish

The site-specific typography uses more generous leading, safer word wrapping and responsive headings to avoid descender collisions on narrow displays. Select controls use a progressively enhanced, theme-matched choice sheet with real form values, keyboard navigation and validation; the native select remains available when JavaScript is disabled. Fieldline Works now takes the navy/blue, white and Inter palette direction from [TRIO Renewable Engineering's public website](https://triorenewableeng.com/) while retaining its independent concept identity and original imagery. It does not represent TRIO or claim affiliation.

### Portfolio quality and SEO
Design polish follows a content-first approach (Impeccable's distill, layout and polish guidance): remove ornamental labels/badges and redundant photo captions, preserve real status, filters and selection controls, and keep brand-specific typography and imagery. Concept disclosures remain in footers and relevant forms.
The root custom 404 uses absolute project URLs so nested missing paths can recover. Sitemap includes all 23 content pages (five demo families, portfolio and studio). Each content page supplies a canonical URL, index metadata and social preview. The project robots.txt is migration-ready and references the sitemap; GitHub Pages project URLs are under a subdirectory, so crawlers use host-level /robots.txt instead. Submit the sitemap directly to Search Console after verifying ownership; no host-root robots or other repositories are modified. When moving to a custom domain, update canonicals, sitemap, robots, and absolute 404 links.

Showcase thumbnails in the portfolio hub and Bixpurr Solutions are actual browser screenshots of the deployed demo revision, reproduced from its exact source (desktop 1440 × 900 rendered and resized to 1280 × 800; mobile 390 × 844). WebP captures use responsive picture elements; there are no stock thumbnails or fabricated browser windows in the showcase.

### Fieldline machinery visualizations
The preparation, pellet-mill and finishing views are original Blender 4.3 mesh assemblies with keyframed intake material, moving feeder rolls and conveyor slats, rotating ring die and compression rollers, discharge pellets, cooling fan and oscillating screen. Their purpose is to explain material flow, not certify real engineering dimensions, mechanisms, operating settings or manufacturer-specific equipment. The broad process sequence is based on [ANDRITZ biomass pelleting overview](https://www.andritz.com/separation-en/industries/environment/biomass) and [pelleting brochure](https://www.andritz.com/resource/blob/19078/c52f434df98b510e5ecfa894a484f72f/fb-biomass-pelleting-en-data.pdf); no manufacturer CAD, trademarks or photographs were reused in these original models.

Render/build: `blender -b -t 6 --python tools/build-machinery.py -- assets/machinery /tmp/fieldline-render`, then `python tools/package-machinery.py assets/machinery`. The 48 rendered frames per stage are encoded to silent, four-second H.264 MP4s, with WebP posters. The active video plays only when visible and not paused, respects reduced motion and data saver, and uses roughly 92–101 KB per stage. Equipment cards use the same real model posters; their See in motion buttons focus the corresponding stage. The optional Inspect 3D model loads actual glTF binary mesh and merged animation data on click, using the self-hosted official model-viewer 4.4.0 distribution (package license in assets/machinery/model-viewer-LICENSE.txt). Each compressed GLB is reconstructed in memory with browser gzip decompression. WebGL2 or decompression unavailable: stay with the working animated video. This portfolio demo does not require a server or external model viewer CDN.

## December 30 – editorial design and interaction refresh

Four independently art-directed sites were refined, preserving their existing public routes:
- **Pink Courtyard**: photo-led hospitality editorial, room navigation, date/guest and room-capacity validation, illustrative stay estimate, itinerary tabs and gallery.
- **Amber Estates**: architectural portfolio, neighbourhood index, interactive conceptual floor-plan zones, filters, local shortlist and sample viewing brief.
- **Bixpurr Solutions**: project-led keyboard-selectable studio notebook, checked current page screenshots, service-to-brief controls and clearer enquiry journey.
- **Fieldline Works**: technical navy/white process storytelling, step-by-step input/output states, equipment ledger, real pre-rendered machinery animations and optional rotatable self-hosted GLB model.

Inspiration (original implementation, no third-party page templates): RAAS Jodhpur, Heckfield Place, Fogo Island Inn, architectural editorial references, MART Studio and the Energy Ports/Spanlock technical motion references. The portfolios are independent concepts and not commissioned work. The property and hospitality imagery, prices, inventory and rates are illustrative; there is no real payment, booking, property listing or integrated PMS.

Validation: responsive rendered Chromium checks at 320, 390, 768, 1024, 1280 and 1440 widths across the revised sites, page navigation and local assets, interaction regression, keyboard controls, reduced motion, form validation and optional software WebGL GLB loading. Actual physical device performance, live backend booking and formal accessibility certification are not claimed.

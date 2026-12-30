# Nova Web Dz

Order site for Nova Web Dz. Clients pick what they want (site, app, logo, video…), see the price in DA,
fill in their name and phone number, and WhatsApp opens with the full request already written.

Stack: Next.js 16 (App Router) + TypeScript, Tailwind CSS v4, GSAP + ScrollTrigger, Lenis smooth scroll. Fonts: Marcellus and Figtree, stored in `src/fonts` (SIL Open Font License).

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Before you deploy

1. **WhatsApp number**: on Vercel, add an environment variable
   `NEXT_PUBLIC_WHATSAPP_NUMBER` = your number in international format, digits only
   (0551 23 45 67 becomes `213551234567`). Locally, copy `.env.example` to `.env.local`.
2. **Prices, services, options, FAQ, demo sites**: all in `src/config/site.ts`.
   Prices are in DA; set `from: true` on a service to show "à partir de".
   Check the category label of each demo site in `demos`.

Deploy as usual: push to GitHub, import the repo on Vercel.

## How it's built

| Part | File |
| --- | --- |
| Content, prices, demo sites | `src/config/site.ts` |
| Colours, type, all styles | `src/app/globals.css` (tokens at the top) |
| Framed hero, service rail, demo carousel | `src/components/Hero.tsx` |
| White model / final image slider | `src/components/Visuals3D.tsx` |
| Navbar and sliding pill | `src/components/Navbar.tsx`, `src/lib/useLiquidBlob.ts` |
| Service picker, totals, options | `src/components/Services.tsx`, `src/components/Addons.tsx` |
| Form + WhatsApp message | `src/components/OrderSheet.tsx`, `src/lib/whatsapp.ts` |
| Scroll animation (one, plays once) | `src/components/ScrollFX.tsx` |

**The villa** is an original Blender scene: `render/villa.py` builds and renders it (sunset, night) and
`render/villa_clay.py` renders the white model. Run with `pip install bpy`, then
`python3 villa.py dusk 2240 36 dusk.png`. Light mode shows the sunset, dark mode shows the night.

**Service without a price**: set `price: null` in `site.ts`. The site shows "Sur devis", leaves it out of the total
and writes "sur devis" in the WhatsApp message.

**Design rules** (checked with the UI UX Pro Max skill): text contrast at least 4.5:1 in both themes, SVG icons
with labels and no emoji, no auto-sliding carousel, visible keyboard focus, reduced motion respected.

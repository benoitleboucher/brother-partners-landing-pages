# Brother partners landing pages

HTML prototypes of the landing pages for Brother Preferred Partners (resellers), one folder per partner:

| Partner | Folder | Online |
| --- | --- | --- |
| JBM Technology Solutions | `en/brother-for-business/jbm/` | [open](https://brother-partners-landing-pages.pages.dev/en/brother-for-business/jbm/) |
| MicroAge | `en/brother-for-business/microage/` | [open](https://brother-partners-landing-pages.pages.dev/en/brother-for-business/microage/) |

Each page is the full width version by default. The black bar at the top switches between the partners and between the two versions of the design: its "Standard" tab shows the same page without `css/full-width.css` (`?version=standard` in the address).

Plain HTML, CSS and jQuery, with no build step. The folder paths are the page addresses: Cloudflare Pages puts every push to `main` online. All links are relative, so each folder also works on its own.

## What is in a page folder

- `index.html`: the page. Its markup follows the structure of a Kibo (Mozu) CMS page: drop zones, rows, and columns out of 12.
- `css/partner-lp.css`: the styles of the page. Everything is scoped under `.bpp`. On its own, it gives the standard version.
- `css/full-width.css`: the full width version, loaded last. See below.
- `css/brotherca-base.css`: **prototype only**. It stands in for the CMS grid and the global styles that brother.ca already provides. Do not ship it.
- `css/version-bar.css`: **prototype only**. The black bar that switches between the partners and the two versions, with its `<nav>` at the top of the page (and the short script in it that turns `css/full-width.css` off for the "Standard" tab). Do not ship it.
- `js/partner-lp.js`: form behaviour, equal heights and smooth scrolling. Needs jQuery only.
- `js/version-bar.js`: **prototype only**. The download icon of the black bar: on click, it makes a zip of the page on display, without the bar and with only the files the page uses. Do not ship it.
- `assets/`: logos and images.

## Good to know

- **The contact form is simulated**: it validates and shows the thank-you message, but sends nothing.
- Every page carries a `noindex` tag.
- **Tracking**: the pages are ready for Google Tag Manager. See below.
- The partner pages share the same design: only the name, the logo and the contact details change. The MicroAge page is generated from the JBM page, so a design or copy change has to start from the JBM page.

## Full width and standard versions

`css/full-width.css` holds everything that makes the full width version, and nothing else:

- the coloured bands (hero, contact, footer) run the full width of the screen instead of stopping at 1440px, while their content stays on the grid;
- over 1440px, the hero's speed lines stay attached to the printer, and the bars on its right run to the edge of the screen (`assets/speed-lines-right.svg`, stretched);
- rounded corners: pill buttons, form, advantage cards, fields, alert, checkbox, icon badges.

It is loaded last, after `css/partner-lp.css`, and only overrides some of its rules, with the same selectors. To go back to the standard version (square corners, bands capped at 1440px), remove its `<link>` from the page: nothing else depends on it.

The full width version used to have its own folder in each partner's folder (`benoit/`). Those addresses now redirect to the page (`_redirects`).

## Tracking (Google Tag Manager)

The GTM snippet is in each page, in the `<head>` and right after `<body>`, with a placeholder container ID: `GTM-XXXXXXX`. Replace it with the real ID (find and replace). Until then the browser reports `gtm.js` as not found (404), which is expected. If brother.ca already loads GTM on every page, keep the site's snippet and drop the page's.

`js/partner-lp.js` (section 6) pushes these events to `window.dataLayer`. Every event carries `lp_partner` (`jbm`, `microage`), from the page's `data-track-partner`.

| Event | When | Other keys |
| --- | --- | --- |
| `lp_hero_view` | Arrival on the page: the hero is at least half on screen (once) | |
| `lp_scroll_50` | The visitor has scrolled to the middle of the page (once) | |
| `lp_address_expand` | A branch's address is opened with the red + (MicroAge) | `lp_branch`: `goderich`, `kincardine`, `wingham` |
| `lp_shop_click` | Click on "Shop Now" | |
| `lp_contact_click` | Click on the hero's "Contact Us" button | |
| `lp_phone_click` | Click on a phone number | `lp_phone_id`: `hero`, `contact-list`, `thank-you`, `branch-goderich`, `branch-kincardine`, `branch-wingham` |
| `lp_form_submit` | The contact form was sent | `lp_customer_type`: `transactional`, `contractual` or `not_answered` |

The tracked links and buttons carry `data-track-event` (and `data-track-phone`, `data-track-branch`) in the page. No personal data is pushed: nothing the visitor types. To see the events, open the browser's console and type `dataLayer`.

## Preview

Serve the repository with any static server:

```
npx serve .
```

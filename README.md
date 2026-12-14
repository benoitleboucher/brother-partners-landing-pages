# Brother partners landing pages

HTML prototypes of the landing pages for Brother Preferred Partners (resellers), one folder per partner:

| Partner | Version | Folder | Online |
| --- | --- | --- | --- |
| JBM Technology Solutions | Standard | `en/brother-for-business/jbm/` | [open](https://brother-partners-landing-pages.pages.dev/en/brother-for-business/jbm/) |
| JBM Technology Solutions | Full Width | `en/brother-for-business/jbm/benoit/` | [open](https://brother-partners-landing-pages.pages.dev/en/brother-for-business/jbm/benoit/) |
| MicroAge | Standard | `en/brother-for-business/microage/` | [open](https://brother-partners-landing-pages.pages.dev/en/brother-for-business/microage/) |
| MicroAge | Full Width | `en/brother-for-business/microage/benoit/` | [open](https://brother-partners-landing-pages.pages.dev/en/brother-for-business/microage/benoit/) |

Each page exists in two versions of the design, to compare them. The black bar at the top switches between the partners and between the two versions.

Plain HTML, CSS and jQuery, with no build step. The folder paths are the page addresses: Cloudflare Pages puts every push to `main` online. All links are relative, so each folder also works on its own.

## What is in a page folder

- `index.html`: the page. Its markup follows the structure of a Kibo (Mozu) CMS page: drop zones, rows, and columns out of 12.
- `css/partner-lp.css`: the styles of the page. Everything is scoped under `.bpp`.
- `css/brotherca-base.css`: **prototype only**. It stands in for the CMS grid and the global styles that brother.ca already provides. Do not ship it.
- `css/version-bar.css`: **prototype only**. The black bar that switches between the partners and the two versions, with its `<nav>` at the top of the page. Do not ship it.
- `js/partner-lp.js`: form behaviour, equal heights and smooth scrolling. Needs jQuery only.
- `js/version-bar.js`: **prototype only**. The download icon of the black bar: on click, it makes a zip of the page on display, without the bar and with only the files the page uses. Do not ship it.
- `assets/`: logos and images.

## Good to know

- **The contact form is simulated**: it validates and shows the thank-you message, but sends nothing.
- Every page carries a `noindex` tag.
- The partner pages share the same design: only the name, the logo and the contact details change. In each version, the MicroAge page is generated from the JBM page, so a design or copy change has to start from the JBM page and reach both.

## Preview

Serve the repository with any static server:

```
npx serve .
```

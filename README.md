# Brother partners landing pages

HTML prototypes of the landing pages for Brother Preferred Partners (resellers), one folder per partner:

| Partner | Folder | Online |
| --- | --- | --- |
| JBM Technology Solutions | `en/brother-for-business/jbm/` | [jbm](https://brother-partners-landing-pages.pages.dev/en/brother-for-business/jbm/) |
| MicroAge | `en/brother-for-business/microage/` | [microage](https://brother-partners-landing-pages.pages.dev/en/brother-for-business/microage/) |

Plain HTML, CSS and jQuery, with no build step. The folder paths are the page addresses: Cloudflare Pages puts every push to `main` online. All links are relative, so each folder also works on its own.

## What is in a page folder

- `index.html`: the page. Its markup follows the structure of a Kibo (Mozu) CMS page: drop zones, rows, and columns out of 12.
- `css/partner-lp.css`: the styles of the page. Everything is scoped under `.bpp`.
- `css/brotherca-base.css`: **prototype only**. It stands in for the CMS grid and the global styles that brother.ca already provides. Do not ship it.
- `js/partner-lp.js`: form behaviour, equal heights and smooth scrolling. Needs jQuery only.
- `assets/`: logos and images.

## Good to know

- **The contact form is simulated**: it validates and shows the thank-you message, but sends nothing.
- Privacy, Terms and the FR switch are not linked yet.
- Every page carries a `noindex` tag.
- The partner pages share the same design: only the name, the logo and the contact details change. The MicroAge page is generated from the JBM page, so a design or copy change has to start from the JBM page and reach both.

## Preview

Open a page's `index.html` in a browser, or serve the repository with any static server:

```
npx serve .
```

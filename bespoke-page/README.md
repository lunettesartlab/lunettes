# Bespoke page rework (live since 2026-12-27)

The page body in Shopify admin was not changed. The live theme swaps two parts of it:

- `snippets/lal-bespoke-hero.liquid`: first screen and quick answer
- `snippets/lal-bespoke-materials.liquid`: acetate and horn guide
- `snippets/lal-bespoke-body.liquid`: joins them with the page body
- `assets/lal-bespoke.css`: styles
- `sections/lal-guarantees.liquid`: click-to-open promises (emoji and summary are theme editor settings)

`page-body.html` and `build.py` are the preview version used for approval.
`page-body-backup-2026-12-27.html` is the page body as it was.

Raw cotton (`lal-raw-cotton-acetate-source.png`) and raw horn (`lal-raw-buffalo-horn.png`) images in the materials guide are AI generated. Swap them for real photos when available.

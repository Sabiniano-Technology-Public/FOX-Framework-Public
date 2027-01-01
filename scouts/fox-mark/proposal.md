# Scout: fox-mark

- **Status:** implemented
- **Opened:** 2027-01-01

## Why

The README and docs page showed a generated placeholder ("FO" on a house shape). The workspace page and the
launch films already use the orange fox mark, so FOX looked like two products.

## What changes

- MODIFIED: `fox brand` draws the fox mark for the default `short_prefix: FOX`. It uses the theme's
  `primary_color` and `bg_dark`.
- UNCHANGED: any other prefix still gets its initials, so a white-label build never carries the fox.
- MODIFIED: `docs/assets/logo.svg` and `docs/assets/favicon.svg`, regenerated.
- MODIFIED: the website's header logo, tab icon and link preview card (`assets/`), which showed the walking fox.

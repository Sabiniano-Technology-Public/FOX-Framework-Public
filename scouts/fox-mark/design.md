# Design: fox-mark

The two paths come from the icon in `docs/workspace/fox-workspace.html`, cropped to the artwork. They sit in
`scripts/apply-whitelabel.mjs` because `fox brand` rewrites both SVG files and would undo a hand edit.

The website images in `assets/` are PNG files rendered from `docs/assets/logo.svg` and `favicon.svg`.
`assets/social-card.py` builds the link preview card from `assets/logo.png`.

The wording of `social-preview.svg` is out of scope.

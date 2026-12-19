---
name: fox-theme
description: Use when the person types "design a theme", wants their workspace in brand colours, or says the page is hard to read in light or dark mode.
---

# fox-theme

Make a colour theme that looks right and stays readable, in light and dark mode.

## Steps
1. Ask three short questions: brand colours or a mood (give two or three examples), light, dark or both, and any
   accessibility needs (low vision, colour blindness, bright rooms).
2. Build both palettes with these keys, as `#rrggbb`: `bg` (page), `panel` (cards), `field` (inputs), `line`
   (borders), `ink` (text), `muted` (secondary text), `fox` (primary: buttons, active tab, links),
   `amber` (accent: highlights, warnings).
3. Check contrast and show the ratios:
   - `ink` on `bg` and on `panel`: at least 7:1.
   - `muted` on `panel`: at least 4.5:1.
   - `fox` on `panel`: at least 3:1 (the page picks black or white button text automatically).
   Adjust any colour that misses, and say what you changed.
4. Don't rely on colour alone for meaning, and avoid red/green as the only difference between states.
5. Return the theme in a FOX_PATCH as `theme_set` (`name`, `light`, `dark`). The person pastes it into
   Chat → Bring the answer back; the Settings tab shows the contrast check.
6. In a repo, also give the two lines for `fox.config.yaml` (`whitelabel.theme.primary_color` and `accent_color`)
   so the generated page and chat pack match.

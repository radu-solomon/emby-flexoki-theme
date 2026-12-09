# Emby Flexoki Theme

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Custom CSS themes for the [Emby](https://emby.media) web app, built on
[Flexoki](https://stephango.com/flexoki), the ink-on-paper color palette by Steph Ango.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="screenshots/Dark/1-home.png">
    <img src="screenshots/Light/1-home.png" alt="Emby home screen with the Flexoki full layout theme">
  </picture>
</p>

## Screenshots

The full layout theme with the red accent, in light and dark mode.

| | Light | Dark |
| --- | --- | --- |
| **Home** | <img src="screenshots/Light/1-home.png" alt="Home, light mode" width="400"> | <img src="screenshots/Dark/1-home.png" alt="Home, dark mode" width="400"> |
| **Library** | <img src="screenshots/Light/2-library.png" alt="Library, light mode" width="400"> | <img src="screenshots/Dark/2-library.png" alt="Library, dark mode" width="400"> |
| **Movie details** | <img src="screenshots/Light/3-movie.png" alt="Movie details, light mode" width="400"> | <img src="screenshots/Dark/3-movie.png" alt="Movie details, dark mode" width="400"> |
| **Actor** | <img src="screenshots/Light/4-actor.png" alt="Actor page, light mode" width="400"> | <img src="screenshots/Dark/4-actor.png" alt="Actor page, dark mode" width="400"> |

Click any image to see it full size.

## Themes

This repo contains two themes:

| File | What it does |
| --- | --- |
| `emby-flexoki-theme.css` | **Colors only.** Recolors Emby with the Flexoki palette and leaves Emby's layout alone. |
| `emby-flexoki-theme-full.css` | **Colors + custom layout.** Flexoki colors plus a reworked layout: side menu that expands on hover (or stays expanded), pill-shaped header tabs, reordered detail pages, played ribbons on posters, and restyled video OSD, up next and skip intro dialogs. |

Use one file, not both.

## Install

1. In the Emby web app, open the dashboard (**Manage Emby Server**).
2. Go to **Settings** and scroll down to the **Custom CSS** box.
3. Paste the entire contents of one of the CSS files into the box.
4. Click **Save**. The web app reloads with the theme applied.

If the old look sticks around, hard-refresh the page (Ctrl+Shift+R / Cmd+Shift+R)
or clear the browser cache.

Notes:

- Custom CSS only applies to Emby's **web app** (browser and clients that use the
  web app). Native apps such as Android TV, Roku or Emby Theater ignore it.
- The full layout theme loads the "Manrope" font from Google Fonts. If the browser
  can't reach Google Fonts, it falls back to the system font.

To remove the theme, clear the Custom CSS box, save and hard-refresh.

## Choosing colors and side menu (full layout theme)

`emby-flexoki-theme-full.css` ships with **light mode + red accent** and an
**auto-hiding side menu** active. To change them, edit section 2 of the file
before pasting it into Emby:

- **2a. Mode:** leave exactly one of `LIGHT` or `DARK` uncommented.
- **2b. Accent:** leave exactly one of `RED`, `ORANGE`, `PURPLE` or `CYAN` uncommented.
- **2c. Side menu:** leave exactly one of `AUTO-HIDE` (icons only, expands on
  hover) or `ALWAYS EXPANDED` (icons and labels always shown, page moves over)
  uncommented. The expanded menu applies on screens 60em (about 960px) and wider.

A block is commented out when it is wrapped in `/*` and `*/`. Everything else in
the file follows these variables.

## Changing the font (full layout theme)

The full theme uses [Manrope](https://fonts.google.com/specimen/Manrope). To try
another Google font, change two lines at the top of the file:

1. The `@import` line: replace `family=Manrope:wght@400..800`
   with the new family, for example `family=Inter:wght@400;500;600;700`.
2. In section 1, put the new name first in `--font-content`, for example
   `--font-content: "Inter", -apple-system, ...`.

Fonts that suit the theme: **Inter**, **Figtree**, **Geom** (the previous default), **DM Sans**,
**Plus Jakarta Sans**, **Outfit**, **Onest**, **IBM Plex Sans** and
**Atkinson Hyperlegible Next**.

## Taking screenshots

[`tools/screenshots`](tools/screenshots) has a Playwright script that signs in to
Emby and saves screenshots of the home, library, movie details and actor screens
(the images above were made with it).
See its [README](tools/screenshots/README.md) for setup and options.

## Credits

- Color palette: [Flexoki](https://stephango.com/flexoki) by
  [Steph Ango](https://stephango.com), released under the MIT License
  ([kepano/flexoki](https://github.com/kepano/flexoki)).
- Emby theme and layout: Radu Solomon.

## License

[MIT](LICENSE)

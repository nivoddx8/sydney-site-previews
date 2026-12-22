# DX8 Liquid Titanium and Sapphire Edge: Brand Logo System

Final logo direction chosen by Nivod: R1B, Liquid Titanium and Sapphire Edge. The Mobius 8 mark, the DX8 wordmark and the www.dx8.com.au line are all pure vector paths. No SVG in this package contains an embedded raster image, and no text depends on an installed font, so every file renders the same in browsers, Figma, Illustrator and the website build.

## Folders

- `svg/` pure vector SVG files, transparent background.
- `png/` transparent high resolution PNG exports of every SVG in `svg/` (long side about 2400 px), plus the bonus 3D render cutout.
- `favicons/` app icon and favicon set.
- `covers/` horizontal and portrait cover templates, SVG and PNG.
- `DX8 - Liquid Titanium Brand Logo System.png` overview sheet of the whole system.

## svg/ and png/

Naming: `dark-bg` means white DX8 for use on dark backgrounds, `light-bg` means obsidian DX8 (#0b1220) for use on light backgrounds. All PNG exports are transparent, so place them on the matching background.

| File | Use |
| --- | --- |
| `dx8-icon-liquid-titanium` | Standalone Mobius 8 mark, full colour |
| `dx8-icon-mono-white`, `dx8-icon-mono-black` | Standalone mark, single colour silhouette |
| `dx8-horizontal-dark-bg`, `dx8-horizontal-light-bg` | Icon left, DX8 right. Navbars, horizontal covers, slide headers |
| `dx8-horizontal-mono-white`, `dx8-horizontal-mono-black` | Horizontal lockup, single colour |
| `dx8-stacked-dark-bg`, `dx8-stacked-light-bg` | Icon centred above DX8. Portrait covers, vertical banners, square profiles |
| `dx8-stacked-mono-white`, `dx8-stacked-mono-black` | Stacked lockup, single colour |
| `dx8-url-option-1-horizontal-*`, `dx8-url-option-1-stacked-*` | URL Option 1: tracked lowercase www.dx8.com.au sized to the DX8 width |
| `dx8-url-option-2-horizontal-*`, `dx8-url-option-2-stacked-*` | URL Option 2: thin sapphire hairline rule between DX8 and the URL |
| `dx8-url-option-3-horizontal-*`, `dx8-url-option-3-stacked-*` | URL Option 3: tracked uppercase WWW.DX8.COM.AU in sapphire |
| `dx8-icon-3d-render.png` (png/ only) | Bonus: transparent cutout of the original R1B 3D render. Raster, not vector |

Each `*` is `dark-bg` or `light-bg`. Nivod still needs to pick the favourite URL option.

## favicons/

| File | Size |
| --- | --- |
| `favicon.svg` | Vector app icon, obsidian rounded square |
| `favicon.ico` | 16, 32 and 48 px |
| `favicon-16.png`, `favicon-32.png` | 16 x 16, 32 x 32 |
| `apple-touch-icon.png` | 180 x 180, full bleed square |
| `icon-192.png`, `icon-512.png` | 192 x 192, 512 x 512 |
| `app-icon-1024.png` | 1024 x 1024 master app icon |

Suggested website head tags:

```html
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
```

## covers/

- `dx8-cover-horizontal-1920x1080` horizontal cover, icon left, DX8 and www.dx8.com.au right.
- `dx8-cover-portrait-1080x1350` portrait cover, stacked lockup with www.dx8.com.au.

Both sit on deep obsidian with soft sapphire and titanium ambient light.

## Colours

- Obsidian background: #060911
- DX8 on dark: #ffffff
- DX8 on light: #0b1220
- Sapphire accent: #4f8fe8
- URL text on dark: #a9c6f2
- URL text on light: #2f5fa8

## Notes for the website build

- Colour SVGs are about 1 MB each because the metallic shading is built from layered vector shapes. They gzip to roughly 230 KB, so serve them compressed, or use the PNG exports where file size matters more.
- Monochrome SVGs are about 50 KB.
- Keep clear space around any lockup equal to about one quarter of the icon height.
- Do not recolour the full colour mark or add effects to it.

# Blocksy Child

Reusable Blocksy child theme for Blaze Commerce projects. Powered by Claude, crafted by @jarutosurano.

## Requirements

- WordPress 6.0+
- [Blocksy](https://creativethemes.com/blocksy/) parent theme
- [Blocksy Companion Pro](https://creativethemes.com/blocksy/) (for premium extensions)

## Installation

1. Install and activate the Blocksy parent theme
2. Upload `blocksy-child` to `wp-content/themes/`
3. Activate "Blocksy Child" in Appearance → Themes

## Packaging

When creating release zips:
- Zip filename: `blocksy-child-{version}.zip` (version in filename is fine)
- Folder inside zip: `blocksy-child/` (never with version suffix)
- This ensures WordPress treats uploads as theme updates, not new themes

## CI/CD

- `main` branch → production (manual deploy)
- `develop` branch → staging (auto deploy)
- `feature/*` branches → development

## License

GPL-2.0-or-later

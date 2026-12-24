# Syncifyer Catalog Mode — Admin App

Source code of the admin screens (Dashboard, Rules, Enquiries, Settings) of the
**Syncifyer Catalog Mode** WordPress plugin.
The plugin on WordPress.org ships the compiled files `assets/admin/main.js` and `main.css`; this repository is the human-readable source they are built from.

Built with React + TypeScript and the [`@syncifyer/react`](https://www.npmjs.com/package/@syncifyer/react) UI components (public on npm, GPL-2.0-or-later).

## Build

Requirements: Node 20+ and npm.

```sh
npm install
npm run build        # type check + build dist/main.js and dist/main.css
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server (needs a WordPress site, see below) |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Production build in `dist/` |
| `npm run build:plugin` | Build, then copy `main.js` + `main.css` to `../plugin/assets/admin/` |

## How it runs inside WordPress

- The plugin page renders `<div id="synccm-admin-root">` and loads `assets/admin/main.js`.
- React is **not bundled**: the app uses WordPress's own React (`react`, `react-dom`,
  `react-jsx-runtime` script handles, WordPress 6.6+). Translations use `wp-i18n`.
- The app mounts in a shadow root (`mountShadow` from `@syncifyer/react`), so other plugins' CSS
  can't change it; `main.css` is loaded inside that shadow root. `main.js` and `main.css` must
  come from the same build.
- The plugin passes its settings (REST URL, nonce, CSS URL, countries and pages, …) in `window.SYNCCM_EMBEDDED`.

## Development against a local WordPress

Copy `.env.example` to `.env.development.local` and fill in your site's REST URL and an
application password (Users → Profile → Application Passwords), then run `npm run dev`.

## Licence

GPL-2.0-or-later © Syncifyer

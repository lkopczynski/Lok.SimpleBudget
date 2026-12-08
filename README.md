# Simple Budget

A minimal, offline-first PWA to track expenses against a single recurring budget.

- One budget: amount, currency, weekly or monthly reset
- Add, edit and delete expenses
- Schedule weekly, every-two-weeks or monthly recurring expenses and manage them in Settings
- Dedicated mobile screens for setup, settings, and adding or editing expenses
- Confirm before discarding unsaved expense or settings changes
- Return to the top of the budget after closing a screen
- Data stays on your device (`localStorage`); export/import as JSON in Settings
- English, German and French, selected from the device's primary language; English fallback
- Override the language in Settings or choose Automatic to follow the device
- No build step, no dependencies

**Live:** https://lkopczynski.github.io/Lok.SimpleBudget/

## Structure

```
app/                     the PWA (everything that gets deployed)
	index.html             app shell
	views/                 budget, expense, setup, settings, and shared field markup
	locales/               centralized English, German and French translations
.github/workflows/       GitHub Pages deployment
.github/rulesets/        branch protection ruleset (import via repo settings)
```

## Run locally

```sh
python3 -m http.server 8080 -d app
```

Open http://localhost:8080. Offline support needs HTTPS or `localhost`.

Views are loaded once at startup and cached for offline use. Hash routes keep navigation
inside the app without page reloads or server rewrites, including on GitHub Pages:
`#/budget`, `#/setup`, `#/settings`, `#/expenses/new`, and `#/expenses/<id>`.
Reloading or opening a route directly preserves the selected view; setup is required
before accessing other views. Missing expenses and unknown routes return to the budget.

Recurring expenses are created on the device when the app is opened or while it is
running. The expense date and time determine the schedule unless an optional start
date is supplied; the optional end date is inclusive. Monthly schedules clamp to the
last day of shorter months. Future occurrences within the current budget period are
shown as previews and excluded from spending until they are due. Editing or deleting
a schedule affects future expenses only; generated expenses remain independently
editable. Schedules are included in exports, and older backups without schedules
can still be imported.

Regional language variants such as `de-CH` and `fr-CA` use German and French text
with regional date and currency formatting. Unsupported or undetected languages use
English. All translations are cached for offline use.

## Deploy

Pushes to `main` that touch `app/` deploy via GitHub Actions (Settings → Pages → Source: **GitHub Actions**).

When changing app files, bump `CACHE` in `app/sw.js` so installed copies update.

## License

[MIT](LICENSE)

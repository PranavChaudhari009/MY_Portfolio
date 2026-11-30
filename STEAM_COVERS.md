# Static game covers

The game cover importer uses public Steam Store search/app-details endpoints and Steam's public portrait library assets. It requires no Twitch account, API key, or frontend secret.

Run:

```bash
npm run games:fetch
```

The script verifies the Steam identity and requested edition where possible, validates image bytes before writing them to `public/images/games/`, updates `src/data/games.ts`, and records source URLs in `public/images/games/ATTRIBUTION.md`. Ambiguous or unavailable titles remain compact fallbacks.

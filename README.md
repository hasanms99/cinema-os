# Cinema OS

Cinema OS is a Persian, right-to-left movie and TV-series library. Track what you want to watch, keep personal ratings, compare shared titles with other profiles, and browse your friends' lists.

**Live site:** https://hasanms99.github.io/cinema-os/

## Features

- Separate profiles, watch lists, collections, and series progress.
- Personal ratings and seven rating criteria, kept separate from IMDb and TMDB scores.
- Shared-profile comparison, including ratings for titles profiles have in common.
- Add a title from another profile's list without copying their personal rating or watch progress.
- Optional TMDB search for titles, posters, release years, and TV-series season and episode counts.
- Import and export backups from the site's Tools page.

## Using the site

Open the live site over HTTPS. The site is static and does not require installing anything.

To preview a local copy, serve the project over `http://localhost` instead of opening `index.html` as a `file://` URL. For example, from the project folder run:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. Browsers may block API and database requests from local `file://` pages.

## Set up TMDB search

TMDB search needs a TMDB API key. The key is not included in this repository, so search will not work until a key is added in the browser.

1. Create an account at [themoviedb.org](https://www.themoviedb.org/).
2. In your account settings, open the API section and request an API key for developer use.
3. Copy the **API Key (v3 auth)**. Do not use the separate API Read Access Token.
4. In Cinema OS, open **Settings → TMDB API key**, paste the key, and save it.
5. Return to **Archive**, search for a title, and try the English language option if a Persian search has no results.

The app saves this key only in that browser's local storage; it is not synchronized with profiles. Do not put a personal API key in this repository or send it in a public issue. A browser-based site cannot hide a key from someone using that browser. Check TMDB's current terms and account requirements when requesting a key.

TMDB ratings are not IMDb ratings. The app labels TMDB scores as TMDB; enter an IMDb score separately if you want to keep one.

### If search does not work

- **“TMDB key not configured”**: save your API Key (v3 auth) in **Settings**.
- **Unauthorized / invalid key**: check that the key was copied correctly and is the v3 API key, not the Read Access Token.
- **No results**: try the original/English title or change the type and language filters.
- **Connection or browser error**: check the internet connection and open the HTTPS site or a localhost preview, not a `file://` page. Some browser extensions or network filters can block TMDB.
- **Too many requests**: wait a little before searching again.

## Optional shared profiles (Supabase)

The live site is configured to use Supabase for profile and library synchronization. To configure another deployment:

1. Create a project at [supabase.com](https://supabase.com/).
2. Run the SQL in [`supabase-schema.sql`](supabase-schema.sql) in that project's SQL Editor.
3. Set the Supabase project URL and public publishable key in `index.html`.
4. Deploy the site over HTTPS and reload it.

The provided SQL policies allow anonymous visitors to read, add, change, and delete every shared profile. Profile names, avatars, library entries, notes, and ratings should therefore be treated as public. Never put a Supabase `service_role` key in a browser-based site.

## Deploying to GitHub Pages

This repository includes a GitHub Actions workflow that deploys the static site when changes are pushed to `main`. In the repository's **Settings → Pages**, select **GitHub Actions** as the build and deployment source.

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

## Set up shared TMDB search

TMDB searches go through a Supabase Edge Function so the API key is kept on the server instead of being copied to every visitor's browser. Set it once as a Supabase Function Secret; visitors do not need their own key.

1. Create or use a TMDB account and obtain an **API Key (v3 auth)** from [TMDB API settings](https://www.themoviedb.org/settings/api). Do not use the separate API Read Access Token.
2. In the Supabase project connected to this site, open **Edge Functions → Secrets** and add a secret named `TMDB_API_KEY` with the API key as its value.
3. Install the [Supabase CLI](https://supabase.com/docs/guides/cli), sign in, and link this repository to the Supabase project:

   ```sh
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase functions deploy tmdb-search
   ```

4. Open Cinema OS and search from **Archive**. No API key should be entered in the site or committed to the repository.

The function only accepts search and TV-details requests for this site, but the site is public: visitors can use its shared TMDB connection and consume the account's API quota. Review TMDB's current terms and usage limits. If the key previously appeared in a public place, revoke it in TMDB and create a replacement before adding the Secret.

If TMDB rejects the key, confirm that the Secret is named exactly `TMDB_API_KEY` and contains the API Key (v3 auth). After changing a function Secret, retry the search; after changing the function code, deploy the function again.

TMDB ratings are not IMDb ratings. The app labels TMDB scores as TMDB; enter an IMDb score separately if you want to keep one.

### If search does not work

- **Server key not configured**: add the `TMDB_API_KEY` Secret in the Supabase project and deploy `tmdb-search`.
- **TMDB rejected the server key**: check that the Secret contains the API Key (v3 auth), not the Read Access Token.
- **No results**: try the original/English title or change the type and language filters.
- **Connection or browser error**: check the internet connection and open the HTTPS site or a localhost preview, not a `file://` page. Some browser extensions or network filters can block TMDB.
- **Too many requests**: wait a little before searching again.

## Optional shared profiles (Supabase)

The live site is configured to use Supabase for profile and library synchronization. To configure another deployment:

1. Create a project at [supabase.com](https://supabase.com/).
2. Run the SQL in [`supabase-schema.sql`](supabase-schema.sql) in that project's SQL Editor.
3. Set the Supabase project URL and public publishable key in `index.html`.
4. Add the `TMDB_API_KEY` Function Secret and deploy `supabase/functions/tmdb-search`.
5. Deploy the site over HTTPS and reload it.

The provided SQL policies allow anonymous visitors to read, add, change, and delete every shared profile. Profile names, avatars, library entries, notes, and ratings should therefore be treated as public. Never put a Supabase `service_role` key in a browser-based site.

## Deploying to GitHub Pages

This repository includes a GitHub Actions workflow that deploys the static site when changes are pushed to `main`. In the repository's **Settings → Pages**, select **GitHub Actions** as the build and deployment source.

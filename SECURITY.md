# Security notes

This is a static site: no server code, no database, no logins, no forms. That removes most of the ways websites get attacked. What is in place:

- **Only one outside service: Google Analytics.** Fonts are hosted in this repo. The only outside script is Google Analytics (`assets/js/analytics.js`), which stays off until a Measurement ID is pasted in. Advertising features and Google signals are disabled. Visitors in Europe see a cookie banner and are only tracked if they accept; everyone can change their choice on `privacy.html`.
- **Content Security Policy** (a `<meta>` tag at the top of each page). Browsers will only run scripts, styles, fonts and images that come from this site (plus Google Analytics' own addresses). If someone ever slipped code into a page, the browser would refuse to load anything from elsewhere.
- **Referrer policy.** Other sites you link to only see your domain, not the full page address.
- **Safe outside links.** Links to other sites open in a new tab with `noopener noreferrer`, so the other site can't control this tab.
- **Email protection.** The address is assembled in the browser from `data-user` and `data-domain`, so simple spam scrapers can't read it from the HTML.
- **No secrets in the repo.** `.gitignore` blocks common secret files. The repository is public: never put passwords, API keys, private documents, or anything you don't want public in it, including old drafts in its history.

## When the site goes live (GitHub Pages)

1. Settings > Pages: turn on **Enforce HTTPS** (on by default for `github.io` addresses; for a custom domain, tick it once the certificate is issued).
2. For a custom domain: verify the domain in your GitHub account settings (Settings > Pages > Verified domains) so nobody else can claim it, and remove old DNS records you don't use.
3. Turn on two-factor authentication on your GitHub account. Your account is the main thing protecting the site.
4. Before uploading images, strip location data (EXIF/GPS) from photos.

## Adding things later

- Embeds (YouTube, Vimeo, maps) or other analytics will be blocked by the Content Security Policy until their address is added to it. Ask before loosening it, and add only the exact service needed.
- Prefer linking to PDFs stored in this repo over third-party file hosts.

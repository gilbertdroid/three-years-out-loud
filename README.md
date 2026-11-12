# Three Years, Out Loud — GitHub Pages PWA

Your original HTML has been converted into an installable Progressive Web App.
The interactive record player, personal letter, time counter, synthesized piano,
and embedded voice recording are preserved.

## Files to publish

Upload **the contents of this folder** to the root of a GitHub repository:

- `index.html` — main interactive app
- `voice-note.m4a` — original recording, extracted losslessly from your HTML
- `manifest.webmanifest` — app name and install information
- `sw.js` — offline cache, including audio range support for iPhone
- `icons/` — Home Screen icons
- `.nojekyll` — tells GitHub Pages to serve the files directly

Keep the `icons` folder and file names as provided. The ZIP itself cannot be
uploaded as a single file to GitHub Pages: **unzip it first**.

## Publish to GitHub Pages

1. Create a GitHub repository (or use a repository you own).
2. Upload **all files** above to the repository root and commit.
3. Open **Settings > Pages**.
4. Set **Source** to **Deploy from a branch**; choose **main** and **/(root)**; save.
5. When Pages is published, open the displayed HTTPS URL.
   For a repository named `three-years`, the usual URL is
   `https://YOUR_USERNAME.github.io/three-years/`.

## Add to iPhone Home Screen

1. Open the GitHub Pages HTTPS link in Safari.
2. Open Share, then **Add to Home Screen**.
3. Turn on **Open as Web App** and tap **Add**.
4. Open the new icon, play the voice recording and try airplane mode.

Offline use begins **after the app has been opened online** and the service
worker has installed successfully. Wait for the first load to finish before
trying airplane mode. Links to third-party sites need a connection.

## Updating

Replace the repository files, change `VERSION` in `sw.js` from `v1` to `v2`,
and commit. On the next online visit, the app can update its offline cache.

## Important: Privacy

**GitHub Pages websites are public.** This app contains a private letter and a
voice note. Anyone with the deployed URL can access them, and public-repository
files can be viewed/downloaded. Do not publish if this should remain private.

## Notes

- Audio file is AAC in an MP4 container; `.m4a` is the standard audio extension.
- Touch drag, the Play/Lift button, and Replay are preserved.
- The Play and Replay controls invoke audio inside the tap handler to avoid
  iPhone Safari's audio-autoplay restriction.
- Remote Google Fonts may need a first online load before they're cached; local
  fallback fonts are available offline.
- This is a PWA, not an App Store IPA or native iOS app.

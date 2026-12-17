# UGS Plus (`UGS-Plus`)

A customized, auto-categorizing web game launcher and hosting setup that combines the upstream **Ultimate Game Stash** (`ugs-singlefile`) library with a custom collection of games, tools, and oversized clients—powered by **Cloudflare Workers**, **Cloudflare R2**, and **jsDelivr**.

---

## How It Works

UGS Plus splits the work across three parts so that small HTML files, massive 300 MB+ clients (like Eaglercraft WASM builds), and upstream games all load smoothly without hitting CORS errors, memory crashes, or bandwidth limits:

1. **The Launcher (`UGS++.html`)**
   * Provides a sticky search bar, live filtering (`/` to search, `Esc` to clear), dynamic category tabs, and an A–Z quick-jump strip.
   * Defaults to the **Cloudflare Worker** provider, with a header toggle button to switch between **Cloudflare** and **jsDelivr**.
   * Opens games inside an **in-launcher viewer overlay** with navigation controls: **Back**, **Reload**, **Fullscreen**, **Download**, **Copy `data:text/html;base64` Link** (a clean fullscreen iframe embed), and **Open in New Tab** (`about:blank`).
   * The **Download** and **Copy Link** tools appear strictly inside the viewer bar when viewing a game in the launcher.

2. **The Cloudflare Worker (`worker.js`)**
   * Proxies the upstream `games.js` directory and rewrites asset links so they pass through your Worker with proper CORS headers (`Access-Control-Allow-Origin: *`).
   * Automatically scans your **Cloudflare R2 bucket** (`ugs-plus-db`) or GitHub repository tree to generate `/custom-repo.js`, grouping every `.html` file into categories based on its folder path.
   * Streams large files (such as Eaglercraft clients) directly into fullscreen `<iframe>` embeds to avoid browser memory limits and jsDelivr's 20 MB cap.
   * Handles special characters, spaces, parentheses, and brackets in filenames via path normalization (`decodeURIComponent` → `encodeURIComponent`).
   * Falls back cleanly from **R2** → **GitHub (`media.githubusercontent.com` / `raw.githubusercontent.com`)** → **upstream `ugs-singlefile`**.

3. **Storage & Fallback (`UGS-Plus` Repo + Cloudflare R2)**
   * **Regular HTML files** (`AI_GAMES/`, `AI_GAMES/Not_Games/`, `games/`, `Proxies/`, `MISC/`) are stored in this repository and served via either jsDelivr or Cloudflare.
   * **Oversized files (>100 MB, including ~379 MB builds)** are hosted in **Cloudflare R2** (`ugs-plus-db`) and streamed directly through the Worker to avoid Git LFS pointer issues and bandwidth quotas.

---

## Repository Structure

```text
UGS-Plus/
├── AI_GAMES/               # Custom AI-generated games
│   └── Not_Games/          # Editors, calculators, and utility tools
├── eaglercraft/            # Large / WASM Eaglercraft clients (streamed via iframe)
├── games/                  # Additional standalone HTML games
├── Proxies/                # Web proxies / browsers
├── MISC/                   # Miscellaneous utilities
├── custom-repo.js          # Static fallback launcher script for jsDelivr
├── UGS++.html              # Standalone web launcher interface
├── worker.js               # Cloudflare Worker backend & R2 scanner
└── wrangler.jsonc          # Cloudflare Wrangler configuration
```

---

## Credits

A huge thank you to the team behind **Ultimate Game Stash** (`bubbls/ugs-singlefile`) for maintaining the upstream game directory and jsDelivr distribution that powers the A–Z Library in this launcher.

---

## Using the Links in Your Own Program

You can load the game directory and custom categories directly into your own HTML page or launcher using either the **Cloudflare Worker** (recommended) or **jsDelivr** links.

### Required HTML Containers
Both scripts look for the following elements in your page to inject the category buttons and sidebar shortcuts:

```html
<div id="sidebar"></div>
<div id="sections-container"></div>
```

### Option 1: Cloudflare Worker (Recommended)
Supports automatic R2/GitHub folder scanning, CORS headers, path normalization, Git LFS fallback, and large-file streaming (including Eaglercraft).

```html
<!-- Upstream A–Z Library (proxied through Cloudflare) -->
<script src="https://ugs.jack-napoleon-7ec.workers.dev/games.js"></script>

<!-- Auto-generated custom categories -->
<script src="https://ugs.jack-napoleon-7ec.workers.dev/custom-repo.js"></script>
```

To fetch or embed a specific file directly through the Worker:

```text
https://ugs.jack-napoleon-7ec.workers.dev/<FOLDER>/<FILENAME>.html
```

Example:
```html
<iframe
  src="https://ugs.jack-napoleon-7ec.workers.dev/AI_GAMES/2048%20V2.html"
  allowfullscreen
  style="width:100%; height:100%; border:0;">
</iframe>
```

### Option 2: jsDelivr CDN
Works well for standard HTML files under 20 MB. *(Note: jsDelivr does not serve files over 20 MB or Git LFS files, so `custom-repo.js` automatically routes Eaglercraft clients and failed fetches through the Cloudflare Worker.)*

```html
<!-- Custom categories script via jsDelivr -->
<script src="https://cdn.jsdelivr.net/gh/OberonFTW/UGS-Plus@main/custom-repo.js"></script>

<!-- Upstream Ultimate Game Stash A–Z Library via jsDelivr -->
<script src="https://cdn.jsdelivr.net/gh/bubbls/ugs-singlefile@main/games.js"></script>
```

To fetch a specific small file directly from jsDelivr:

```text
https://cdn.jsdelivr.net/gh/OberonFTW/UGS-Plus@main/<FOLDER>/<FILENAME>.html
```

Example:
```javascript
const res = await fetch(
  "https://cdn.jsdelivr.net/gh/OberonFTW/UGS-Plus@main/AI_GAMES/Tetris.html"
);
const html = await res.text();
```

---

## Quick Setup (Running Your Own Worker + R2 Instance)

1. Upload `UGS++.html` to your GitHub repo or open it locally in a browser.
2. Create a Cloudflare R2 bucket (e.g., `ugs-plus-db`) and upload your folders/large files (for files >300 MB, use an S3-compatible client like Cyberduck or `rclone`).
3. Create a Cloudflare Worker, paste in `worker.js`, and add an **R2 Bucket Binding**:
   * **Variable name:** `UGS_BUCKET`
   * **R2 bucket:** `ugs-plus-db`
4. Deploy the Worker and update `WORKER_ORIGIN` in `UGS++.html` (and `custom-repo.js` if using jsDelivr) to match your own `*.workers.dev` URL.

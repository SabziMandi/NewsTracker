# Context News Tracker (PWA)

A no-install news/event tracking Progressive Web App for iPhone and Mac. It is built with plain HTML/CSS/JS and can be hosted for free on GitHub Pages, Cloudflare Pages, or Netlify.

## What it does

- Track **multiple topics** with context summaries and keywords.
- Add/edit/delete topic-level **news/event items** (CRUD).
- Built-in **curated source packs** (Global Affairs, Tech & AI Policy, Business & Markets).
- **Focus mode**: star important topics and filter your list to focused topics only.
- Track date, details, source URL, importance, and status for each item.
- Filter and sort by status/date/importance.
- Import headlines from RSS feeds using the free `rss2json` endpoint.
- Export/import tracker data as JSON for backup and recovery.
- Optional **single-user Firebase cloud sync** across devices using one private sync key.
- Install as a PWA (home screen on iPhone, dock/app launcher on Mac).
- Works offline for previously loaded assets and data.

## Beginner step-by-step (simple version)

If you are new to coding, follow these exact steps.

### Part A — Start the app on your computer

1. Install Python from <https://www.python.org/downloads/> (if you do not already have it).
2. Open **Terminal** on Mac.
3. Go to this project folder (replace with your path):
   ```bash
   cd /path/to/NewsTracker
   ```
4. Start a small local web server:
   ```bash
   python3 -m http.server 8000
   ```
5. Open your browser and go to:
   - <http://localhost:8000>

You should now see the app.

### Part B — Add your first topic and news items

1. Click **+ New Topic**.
2. Fill in:
   - Topic name (example: `AI Regulation`)
   - Context summary (why this topic matters)
   - Keywords (comma-separated)
   - Optional RSS source links (one per line)
3. Click **Save Topic**.
4. Click **+ Add Item** to add a news/event entry.
5. Fill in date, headline, details, source link, importance, and status.
6. Click **Save Item**.

### Part C — Use curated packs (quick start)

1. In **Curated Source Pack**, choose a pack.
2. Click **Apply Pack**.
3. The app adds pre-made topics and source links for you.

### Part D — Track only important topics (Focus mode)

1. Open a topic.
2. Click **☆ Focus** (it becomes **★ Focused**).
3. Turn on **Show focused topics only** to hide everything else.

### Part E — Install on iPhone and Mac (no App Store needed)

#### iPhone (Safari)
1. Open your hosted app URL in Safari (not localhost).
2. Tap **Share**.
3. Tap **Add to Home Screen**.

#### Mac (Safari)
1. Open the app URL.
2. Click **File → Add to Dock**.

### Part F — Keep your data safe

1. Click **Export JSON** regularly (backup).
2. Save the file to iCloud Drive, Google Drive, or Dropbox.
3. On another device, open app → **Import JSON** and choose that file.

## Optional: single-user Firebase cloud sync

Use this only if you want automatic sync across your own devices.

1. Create a Firebase project (Spark/free plan is usually enough for personal use).
2. In Firebase Console → Project settings → Your apps, copy web config values.
3. Open `firebase-config.js` and set:
   - `enabled: true`
   - `apiKey`, `authDomain`, `projectId`, `appId`
4. In app, enter your private sync key and click **Connect Cloud**.

> The sync key hashes into one Firestore document path (`singleUserTrackers/<hash>`), designed for one person using multiple devices.

## Free hosting (so iPhone can access it)

- **GitHub Pages**: Push this repo and enable Pages from branch root.
- **Cloudflare Pages / Netlify**: Connect repo and deploy as static site.

No server/database is required unless you enable Firebase sync.

## Reliability and privacy notes

- Local mode stores data in `localStorage` on each device.
- Cloud mode syncs through your own Firebase project.
- RSS import depends on third-party feeds and `rss2json` availability.


## No-install alternatives

If you do **not** want to install anything locally, here are easy options:

1. **Use this app as a hosted website (recommended)**
   - Deploy to GitHub Pages, Netlify, or Cloudflare Pages.
   - Then just open the URL in Safari/Chrome.
   - You can use it directly in the browser without installing it to home screen/dock.

2. **Google Sheets tracker (fastest non-technical option)**
   - Create columns: Topic, Date, Headline, Source URL, Importance, Status, Notes.
   - Use filters and conditional formatting for priority.
   - Works on iPhone + Mac immediately.

3. **Notion database**
   - Create one database for Topics and one for Events.
   - Link them with Relations.
   - Use views: “By topic”, “Today”, “High importance”.

4. **Airtable free base**
   - Great if you want form-style entry + mobile access.
   - Easy sort/filter/group without writing code.

If you want, I can next give you the **simplest path** (10-minute setup) for either:
- hosted website version of this app, or
- Google Sheets version with template columns/formulas.


## Step-by-step: deploy on GitHub Pages

Yes — you can use this app by deploying it on GitHub.

### 1) Create a GitHub repository

1. Sign in to GitHub.
2. Click **New repository**.
3. Name it (example: `news-tracker`).
4. Set it to **Public** (easiest for free GitHub Pages).
5. Click **Create repository**.

### 2) Upload this project

If your code is already local, run these commands inside the project folder:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 3) Turn on GitHub Pages

1. Open your repository on GitHub.
2. Click **Settings**.
3. Click **Pages** in the left menu.
4. Under **Build and deployment**:
   - Source: **Deploy from a branch**
   - Branch: **main**
   - Folder: **/ (root)**
5. Click **Save**.

### 4) Wait for deployment

- GitHub usually takes 1–3 minutes.
- Your live URL will look like:
  - `https://<your-username>.github.io/<your-repo>/`

### 5) Open on iPhone and Mac

- Open that URL in Safari/Chrome.
- You can use it directly in browser (no install required).
- Optional install:
  - iPhone Safari: **Share → Add to Home Screen**
  - Mac Safari: **File → Add to Dock**

### 6) Update your app later

Whenever you change files locally:

```bash
git add .
git commit -m "Update tracker"
git push
```

GitHub Pages will auto-publish the newest version.

### Troubleshooting

- If page is blank, wait a minute and hard refresh browser.
- If styles/scripts seem old, clear cache and reload.
- Make sure Pages is using `main` and `/ (root)`.


## One-pass GitHub Pages checklist (copy/paste)

Replace these 2 values first:
- `<GITHUB_USERNAME>`
- `<REPO_NAME>`

Then run:

```bash
cd /path/to/NewsTracker
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<GITHUB_USERNAME>/<REPO_NAME>.git
git push -u origin main
```

Then on GitHub website:
1. Open `https://github.com/<GITHUB_USERNAME>/<REPO_NAME>`
2. Go to **Settings → Pages**
3. Set:
   - Source: **Deploy from a branch**
   - Branch: **main**
   - Folder: **/ (root)**
4. Click **Save**

Your app URL will be:
`https://<GITHUB_USERNAME>.github.io/<REPO_NAME>/`


## Single-file version (upload one HTML and start)

If you want the easiest path, use:
- `one-file-news-tracker.html`

Steps:
1. Create a GitHub repo.
2. Upload `one-file-news-tracker.html`.
3. In **Settings → Pages**, set source to **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Open your Pages URL and start tracking.

You do not need to install Node, Python, or build tools for this single-file mode.


## How to download `one-file-news-tracker.html`

Use whichever method is easiest for you:

### Option A: From GitHub website (no terminal)
1. Open the file in your repo: `one-file-news-tracker.html`.
2. Click the **Raw** button.
3. Right-click the page and choose **Save As...**
4. Save it as `one-file-news-tracker.html` on your computer.

### Option B: If you already have this repo on your computer
- The file is already in your project folder.
- On Mac Finder, open the folder and drag `one-file-news-tracker.html` wherever you want.

### Option C: Download whole repo as ZIP
1. On GitHub repo page, click **Code**.
2. Click **Download ZIP**.
3. Unzip it and find `one-file-news-tracker.html` inside.


## Get `one-file-news-tracker.html` from Codex to your local machine

If you are using Codex and want this file on your local computer:

1. In Codex file explorer, open `/workspace/NewsTracker/one-file-news-tracker.html`.
2. Use **Download** (or right-click → download) to save it locally.
3. Save the file name exactly as `one-file-news-tracker.html`.

If you prefer terminal commands inside Codex first:

```bash
cd /workspace/NewsTracker
cp one-file-news-tracker.html /tmp/one-file-news-tracker.html
```

Then download `/tmp/one-file-news-tracker.html` via the Codex file UI.


### Browser download page (fastest)

Open `download-one-file.html` in your browser and click **Download now**.
This uses a direct download link to `one-file-news-tracker.html`.


## Upload only `one-file-news-tracker.html` to GitHub (no terminal)

Follow these exact clicks:

1. Go to <https://github.com> and sign in.
2. Click the **+** button (top-right) → **New repository**.
3. Enter a repo name (example: `news-tracker`).
4. Choose **Public**.
5. Click **Create repository**.
6. On the new repo page, click **Add file** → **Upload files**.
7. Drag and drop `one-file-news-tracker.html` into the upload box.
8. Scroll down to **Commit changes**.
9. Keep message as is (or write `Add one-file tracker`).
10. Click **Commit changes**.
11. Open **Settings** tab.
12. In left menu, click **Pages**.
13. Under **Build and deployment** choose:
    - Source: **Deploy from a branch**
    - Branch: **main**
    - Folder: **/ (root)**
14. Click **Save**.
15. Wait 1–3 minutes, then open:
    - `https://<your-username>.github.io/<repo-name>/`

That URL is your live app.


### Where is `one-file-news-tracker.html` located?

In this Codex environment, it is saved at:
- `/workspace/NewsTracker/one-file-news-tracker.html`

What to drag into GitHub upload box:
1. First download that file from Codex to your computer.
2. It will usually end up in your **Downloads** folder.
3. Open Finder → Downloads.
4. Drag `one-file-news-tracker.html` from Downloads into GitHub's upload area.

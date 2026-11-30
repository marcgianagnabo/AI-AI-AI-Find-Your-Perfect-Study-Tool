# AI-AI-AI: Find Your Perfect Study Tool

A small static Math 10 project built with HTML, CSS, and vanilla JavaScript. The quiz and cosine-similarity calculation run in the visitor's browser; there is no server, framework, build step, or collection of quiz answers.

## Run locally

Open `index.html` in a browser. The relative asset and stylesheet paths also work when served from a local static server.

## Deploy to Cloudflare Pages

1. Keep `index.html`, `styles.css`, `script.js`, and the `assets` folder together.
2. In Cloudflare, create a Pages project and connect the Git repository, or use **Direct Upload** to upload the project files.
3. For this plain static site, leave the build command empty. Set the output directory to the project root (often shown as `/`).
4. Deploy. Cloudflare Pages will serve `index.html` at the site root.

The supplied `TITLE PAGE.png` is used as the cover image. Other source images remain in `assets/` and can be added to the page as needed.

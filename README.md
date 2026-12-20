# Heeyoung Emily Ghang · Research Portfolio

A static site (plain HTML, CSS and a little JavaScript, no build step), made for GitHub Pages.

## Files

- `index.html`: the whole site on one scrolling page: the photo wall (home), About, Research & Projects (Research, Publications & Talks, Projects, Industry Projects) and Fun
- `projects/project-template.html`: a project page. Copy it once per project.
- `assets/css/style.css`: all styling. Colors and fonts are at the top under "Design tokens".
- `assets/js/main.js`: motion (fade-ins, header behavior, section tabs)
- `assets/images/`: put your images here

## Placeholders

Anything highlighted with a dashed outline on the page is a placeholder. In the HTML these are wrapped in `<span class="ph">…</span>`. Replace the text and remove the `ph` class. Gray striped boxes are image placeholders: replace `<div class="img-ph" ...></div>` with `<img src="assets/images/your-file.jpg" alt="description">`.

## Preview locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Designs on this branch

- The site at the top level is the **lab notebook** design with a one-page layout and a photo wall held up by round stickers.
- `editorial/` holds a complete copy of the site in the **editorial journal** design. Same pages and placeholders; only the home page and stylesheet differ. Whichever design is chosen gets moved to the top level before launch.

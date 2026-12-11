# Suraj Singh · Developer Portfolio

A static portfolio for my backend, web and data projects. It includes selected work, internship experience, and a contact page.

**[View the live portfolio](https://timshatel-byte.github.io/portfolio/)** · **[About](https://timshatel-byte.github.io/portfolio/about.html)** · **[Contact](https://timshatel-byte.github.io/portfolio/contact.html)**

## Run it locally

No packages or build step are required. From the repository folder:

```sh
python -m http.server 8000
```

Open `http://localhost:8000`. The site uses HTML, CSS and a small JavaScript helper for email drafts. The contact form never submits to a server; it opens the visitor’s email app.

## Verify the site

Run `npm test` with Node.js 20 or later. Tests check page links, accessible form labels, and the email draft and copy behaviors. No npm dependencies are required.

## Project layout

- `index.html`: introduction and featured projects
- `about.html`: education, experience, and skills
- `contact.html`: direct links and a draft-email form
- `assets/`: site styles, favicon, and form helper

GitHub Pages serves the static files from this repository. Existing page URLs remain unchanged.

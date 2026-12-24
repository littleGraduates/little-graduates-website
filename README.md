# The Little Graduates — thelittlegraduates.in

Static site built with [Astro](https://astro.build). All content lives in this repo as markdown — fully version-controlled in git.

## Structure

- `src/content/blog/` — blog posts (markdown + frontmatter)
- `src/content/programs/` — program pages (Playgroup, Nursery, LKG, UKG, Daycare, Afterschool)
- `src/content/events/` — events
- `src/data/site.json` — phone, address, WhatsApp, logo and other site settings
- `src/data/gallery.json` — gallery images
- `src/data/curriculum.ts` — what children learn at each level (curriculum and programme pages)
- `src/components/LeadForm.astro` — the visit, fees and contact forms, with their script in `src/scripts/lead-form.ts`
- `src/integrations/responsive-images.mjs` — makes small WebP copies of every `/media/` photo at build time
- `src/pages/` — page templates (home, about, contact, book-a-tour, …)
- `public/admin/` — Sveltia CMS so non-technical staff can edit content in a browser

## Develop

```bash
npm install
npm run dev        # local preview at localhost:4321
npm run build      # production build to dist/
```

## Edit content without code

Staff edit posts, photos, programs, events and site settings at
https://thelittlegraduates.in/admin/ (GitHub login; add staff as repository
collaborators). Every save is a commit to `main`, which puts the change live.

Photos can be uploaded at full size; the build shrinks them for phones.
To stop visits being booked on a holiday, add the date under Site info, "Closed days".
Sundays, and Saturdays after 4:30 pm, are always closed.

## Deploy

Pushing to `main` builds the site and publishes it to the school's cPanel hosting:

1. `.github/workflows/deploy.yml` runs `npm run build` and pushes the result to the `deploy` branch.
2. The same workflow asks cPanel to pull that branch, and `.cpanel.yml` copies the files into place.

Enquiry forms post to `public/api/inquiry.php`, which passes them to the school
platform's CRM. Its settings live only on the server, in `api/config.php`.
First-time hosting setup is in `SETUP-CPANEL.md`.

Old WordPress addresses are redirected in `public/.htaccess`.

# Sadiqora Innovations

Simplifying complexity. Empowering growth.

A static site for geoscience students, researchers, young professionals and SS3 students. Serve this directory as the web root. No build or package installation is required.

## Local review

Run `python3 -m http.server 4173 --bind 127.0.0.1` in the repository root. Open `http://127.0.0.1:4173/`. Opening the HTML directly from disk skips the HTTP context needed for JSON and root-relative URLs.

| File | Purpose |
| --- | --- |
| `index.html` | Home, resource cards, latest videos, biography and optional testimonials |
| `research-desk.html` | Six services, process, integrity rule and contact options |
| `future-skills.html`, `assessment.js` | Two exercise collections and a browser-only self-assessment |
| `exam-prep.html` | SS3 study guide and printable weekly timetable |
| `videos.html`, `videos.js`, `videos.json` | Filterable video library and Home video strip |
| `circle.html`, `books.html`, `404.html` | Mentorship, book update requests and missing pages |
| `nav.js`, `site.css` | Shared header, menu, footer, contact links, analytics and styles |
| `testimonials.js`, `testimonials.json` | Optional Home quotes. The empty array hides the section. |
| `images/`, `fonts/` | Original mark and portrait, illustrations, share cards, video covers and locally hosted fonts with licences |
| `robots.txt`, `sitemap.xml` | Search crawler instructions and seven public URLs |
| [30-day plan](docs/30-day-plan.md), [roadmap](docs/roadmap.md) | Proposed publishing schedule and longer-term ideas |

## Adding a video

1. Open `videos.json`. Copy a record in `videos` and replace its fields with verified information. Use the 11-character `youtubeId` from the YouTube URL, without the rest of the URL. Give each video a unique ID.
2. Set `title`, `description`, `category` and a numeric `order`. Lower numbers appear first. Keep the newest Sadiqora additions first. Home shows the first three without an external `credit`. The starting order follows the original site, which did not record upload dates.
3. Add `credit` for another creator, `short: true` for a vertical player and a confirmed ISO 8601 `uploadDate` when available. Leave unknown dates out. The script creates VideoObject markup from the displayed records. Missing dates can limit eligibility for Google video results.
4. Set `thumbnail` to a root-relative path to a local 16:9 cover you have rights to use. Remove this optional field for the brand card fallback. The privacy-enhanced YouTube iframe loads on activation only.
5. A new category in a record automatically creates a filter. To show a category before it has any videos, add its name to `categories`. No HTML edits are needed to list videos.
6. Run `python3 -m json.tool videos.json`, then check Home and the relevant filter. If retiring an ID, check the exercise links on Future Skills.

## Editing navigation and content

Edit `pages` in `nav.js` once to update both menus. The site root is `/`. Each page needs a `header` with `data-sq-nav`, a `main` with `id="main"`, the shared stylesheet and deferred navigation script. Add new public pages to the sitemap. Maintain the canonical URL, JSON-LD, Open Graph and Twitter tags in the static head so crawlers can read them without running JavaScript. Share cards are 1200 × 630 PNGs.

Update `contacts` in `nav.js` for the reusable contact block. Review page-specific message links and structured profiles if contact details change. The group invitation lives on The Circle. Books opens an email or WhatsApp draft. Sending a message requires the visitor's action. There is no automated mailing list.

Each skills entry contains a summary, an explanation and an exercise in a span. The self-assessment reads those entries directly. Answers live only in the form. For testimonials, keep `testimonials.json` as `[]` until someone approves publication of their exact quote and attribution. Each approved entry needs `quote` and `name`.

## Deployment and analytics

Use a feature branch and pull request. After owner review, the maintainer can publish through the existing Vercel project’s configured production branch. Serve the repository root as static files with no build step. Check the homepage, a missing URL, the video catalogue, share cards and sitemap after publication. Keep `404.html` out of the sitemap and marked `noindex`.

Vercel Web Analytics must be enabled in the project dashboard under **Analytics → Enable**. On a subsequent deployment, verify that `/_vercel/insights/script.js` loads and page views appear in the dashboard. The shared script loads the standard first-party, cookie-free Web Analytics client over HTTPS outside localhost. No analytics settings are changed by editing these files.

## Content TODOs

- **TODO — Academic CV.** Supply the CV and verify degree status before adding academic qualifications, awards or outcomes. Earlier pages disagreed about the degree. The biography uses the owner’s brief.
- **TODO — Video dates.** Add verified upload dates for the 11 existing videos and check the order of the four Sadiqora lessons against the channel.
- **TODO — Exam Prep video.** Add the first verified video ID, title and description when available. The empty category stays visible with a topic suggestion option.

WAEC, NECO and JAMB’s UTME were already named on the SS3 page. The book page intentionally omits unannounced details. The site makes no testimonial claims.

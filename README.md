# Abhishek Mukherjee, product manager

This repository is the source of my portfolio, live at **[meabhishekmukherjee.github.io](https://meabhishekmukherjee.github.io)**.

The work is told as a story in three chapters: turning services work into product, building how the product team works, and bringing AI into the work. Each piece is a folder under [`case-studies/`](case-studies/) with one README, so you can read it here on GitHub or as a designed page on the site.

**1. Turning services work into product**

- [Flows](case-studies/flows/): a self-serve workflow automation engine for approvals and routing.
- [Reporting Suite](case-studies/reporting-suite/): every customer moved to self-serve embedded Power BI.
- [Connectors](case-studies/connectors/): an integrations platform for CRM, ERP and legacy systems.
- [Content builder](case-studies/content-builder/): a content and landing-page builder with AI content generation.

**2. Building how the product team works**

- [The product lifecycle](case-studies/product-lifecycle/): the ten stages every PM and analyst in the product team works inside.
- [COMPASS](case-studies/compass/): an internal visibility tool for roadmap, delivery and cross-team metrics.

**3. Bringing AI into the work**

- [AI Knowledge Hub](case-studies/ai-knowledge-hub/): an internal AI assistant with retrieval checks and response evaluation.
- [Claude tooling for product and engineering](case-studies/claude-tooling/): AI built into daily work, which doubled engineering velocity.
- [Requirement 360](case-studies/requirement-360/): one standard for capturing customer requirements, so the hard questions get asked before the build.

## Project structure

```
case-studies/<folder>/README.md   One piece of work: its card, numbers, stacks and story
_data/story.yml                   The story: chapters, the order of the work, and what the homepage shows
_data/experience.yml              Your roles, LinkedIn style, from the master resume
_data/                            Also credentials, skills, homepage numbers, icons
_config.yml                       Your settings: contact, booking link, GitHub link
index.html                        The homepage: intro, the story in three chapters, experience
work/ experience/ about/          The Work page (map, search, filters), full experience, About
_layouts/ _includes/              Page templates. Rarely changed
assets/                           Styles from the Marker design system; scripts for theme, motion, filters, map
.github/                          The check that runs before every publish
```

The Marker design system is kept outside this repo (it is a claude.ai artifact). Only its two compiled files are here: `assets/css/tokens.css` and `assets/css/components.css`. Change Marker first, then copy them in.

## Adding or changing work

1. Use the portfolio-capture skill in Claude ("add this to my portfolio"). It writes the README, runs the check, and shows a preview of the whole site.
2. Reply "Approved", copy the folder into `case-studies/`, commit and push.
3. Add the folder to a chapter in `_data/story.yml` (`work:` for its place in the story, `home:` to show it on the homepage). That one file sets the order on the homepage, the Work page and each case study's Next link.

Every case study links to its own folder here. If a project has its own repository, set `repo:` in its README to that repository's link instead.

## How publishing works

- Every push to `main` runs **Check and publish** (`.github/workflows/publish.yml`). It checks required fields, links, file sizes and confidential terms, then builds the site with Jekyll and publishes it. If the check fails, nothing is published and the live site stays as it was.
- One-time setup: **Settings > Pages > Source: GitHub Actions**.
- Size budget: images under 300 KB, the resume PDF under 1 MB, any other file under 200 KB, the whole repo under 25 MB. No videos, archives, Office or design files.

## Links you can send

- A piece of work: `/case-studies/flows/`. A section of it: `#impact` (numbers), `#stack`, `#walkthrough` (video), `#who`, `#how`.
- The Work page, filtered: `/work/?area=AI` or several areas, `/work/?area=AI,Platform`.
- Add `?campaign=<company>&ref=<channel>` to any link to see in the analytics that it was opened.

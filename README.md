# Welcome Window 3.0

A clickable design prototype of the SketchUp **Welcome Window 2027** concept, built from the
Figma file *Welcome Window 2027*, plus a **Storybook** of its parts. All data is sample data.

**Live:** [Prototype](https://salvatorereda.github.io/Welcome-Window-3.0/) ·
[Storybook](https://salvatorereda.github.io/Welcome-Window-3.0/storybook/)

Both are rebuilt and published to GitHub Pages on every push to `main`
(`.github/workflows/pages.yml`).

## What's here

| Folder | What it is |
| --- | --- |
| `src/WelcomeHome.tsx` | The whole prototype: pages, sidebar, header, assistant, cards, lists and overlays |
| `src/stories/` | Storybook stories, one group per area |
| `public/welcome-home/` | Icons and images exported from Figma |
| `artifact/` | The ready-to-open build published as a claude.ai Artifact. Open `artifact/index.html` from a local server |

## Run it

You need Node 18 or newer.

```bash
npm install
npm run dev              # the prototype at http://localhost:5173
npm run storybook        # Storybook at http://localhost:6006
```

Other scripts:

```bash
npm run build            # production build of the prototype into dist/
npm run build-storybook  # static Storybook into storybook-static/
npm run build:artifact   # rebuilds artifact/ (single app.js + app.css)
```

## Storybook contents

- **Pages / Welcome Window**: Home (tiles and list), Projects, a project folder, Shared With Me,
  Templates, What's New, and Home at phone width.
- **Layout**: the sidebar (pick the active item in Controls), the header bar, and the
  Create / Open / Learn row.
- **Assistant**: the "Lets Get Building" box.
- **Files**: tile cards (plain and selected), rows of cards, and the three file lists.
- **Overlays**: the comments thread, a single comment, the profile card and the ⋮ file actions
  menu. The profile and ⋮ stories open themselves when they load.

## What the prototype does

- Sidebar and tabs switch views. Each view has its own URL hash, such as `#projects` or `#templates`.
- **Comments** icon: floating Comments Thread panel. You can post a comment, like comments and
  remove the attached image.
- **Profile** icon: profile card.
- **⋮** on cards, list rows and comments: Download a copy, Rename, Duplicate, Details, History,
  Delete. These only close the menu for now.
- **Create New Model** opens SketchUp for Web. **Open From** opens the system file picker.
  **Learn** opens SketchUp on YouTube. **Labs** opens Trimble Labs.
- **Lets Get Building**: Send (or Enter) opens Trimble Assistant with the prompt added as `?q=`.

## Figma sources

Home 106:61821 · Home list 106:61984 · Projects 106:61884 · Project folder 106:61931 ·
Shared With Me 106:62022 · Templates 106:62074 · What's New 106:62192 ·
Comments 106:61251 · Profile 106:61221. The ⋮ menu follows a screenshot rather than a Figma node.

## Tech

React 18, TypeScript, Tailwind CSS 3, Vite 5 and Storybook 8.6.

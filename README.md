# My Tech Year with AI / 2026

An interactive engineering year in seven chapters for Muthukumar. The site uses TypeScript, WebGL, Canvas 2D, local fonts and native HTML controls. Vite emits a static `dist/` folder. No runtime API, analytics, secrets, server functions or external fonts are needed.

## Run locally

Use Node 22 and npm.

```sh
npm ci
npm run dev
```

Drag the opening sculpture or use its arrow keys. Home restores its orientation. Select Chapters for navigation and motion controls. The browser's reduced-motion preference applies automatically. Sound is opt-in and uses short synthesized cues.

The Agentara is a concept simulation. While the network is in view, the 50 agents take turns sending signals in a continuous loop. Select a node or use the arrow keys and Enter to send a signal of your own. The loop continues from that agent. With reduced motion enabled, the network opens in manual mode. Choose Resume motion in Chapters to start the loop.

## Build and verify

The opening sculpture has a separate mint ring for lifetime ChatGPT tokens. Select its center to open a full-screen loop. Each light stands for 100 million tokens. The loop holds at the rounded total for 2.4 seconds before starting again. Tracing the ring or adjusting the slider pauses playback. Use Play loop to resume. With reduced motion enabled, the explorer opens at the full total and waits for Play. Escape closes the view. The animation illustrates scale and does not represent dates.

```sh
npm run build
npm run preview
npx playwright install chromium
npm test
```

On a system with Chrome already installed you can skip the browser download and set `$env:PW_CHANNEL='chrome'` in PowerShell before running the tests. The tests launch their own server on port 4178 and exercise the production bundle under `/review/`. Run the build after every change.

The build checks TypeScript, required metrics, source references, dates, subset consistency and relative asset paths. The responsive suite covers 320, 390, 768, 1280 and 1600 px widths, keyboard and pointer controls, overlays, disclosures, reduced motion, gallery navigation, network interaction and unexpected external requests. Hero screenshots go to `test-results/`. Also inspect a real touch device for scroll and tap comfort.

## Publish on GitHub Pages

1. Commit the source, lockfile and `.github/workflows/pages.yml` to a repository with a `main` branch. Review all public data and links first.
2. In **Settings → Pages → Build and deployment**, choose **GitHub Actions**.
3. Push to `main` or run **Publish My Tech Year** from **Actions**. The job installs dependencies, builds, runs the responsive tests and uploads only `dist/`.
4. Open the deployment URL reported by the workflow. Verify a direct visit to `#workshop`, the locally hosted fonts and the chapter menu.

The Vite base is relative, so a repository subpath and a custom domain work without rewriting paths. For manual hosting, serve the contents of `dist/` over HTTP.

## Editorial data

| File | Purpose |
| --- | --- |
| `data/story.json` | Identity, ordered chapter anchors, AI tools and closing line |
| `data/metrics.json` | Source labels, reporting intervals and aggregate observations |
| `data/commit-days.json` | Anonymous UTC daily counts inheriting scope, unit, verification and provenance from the referenced commits metric |
| `data/projects.json` | Exhibit text, technology, capabilities, optional screenshots and links |
| `data/events.json` | Project-to-competition associations and optional public evidence |
| `data/community.json` | Selected tech events supported by follow-ups, with no email identifiers |
| `data/experiments.json` | AI experiments, tool groups and optional links to exhibits |
| `data/awards.json` | Placements linked to metric IDs |
| `data/notes.json` | Documented bugs, retired approaches and revisions |
| `data/milestones.json` | Dated learning milestones and their evidence |

### Counting rules

The main period is January 1 through November 30, 2026 inclusive. The owner supplied the Vercel Wrapped figures. September is a subset. The remaining deployments have no assigned dates. A project created does not establish a production release. The annual awards are self-reported. The agent count is a design target.

GitHub figures combine accessible public and private histories. Search includes repositories created during the reporting period and older repositories pushed during or after it. Filter default-branch history to linked authors and UTC author dates inside the interval, deduplicate by commit SHA and take the union of dates. The repository creation count uses unique repository IDs. Authored pull requests and issues opened are deduplicated by canonical record URL, with pull requests excluded from issues. Tracked contributions combine authored commits, opened pull requests and opened issues once each. Do not add the result to its components. GitHub’s profile contribution calendar has separate rules and was unavailable. Unlinked authors and inaccessible activity are outside the scope.

ChatGPT profile figures use separate lifetime and snapshot scopes. Sum only disjoint lifetime usage and preserve the rounding of displayed values. Peak tokens, task duration and streaks use the largest observed values. The streak at capture is a historical snapshot. Never infer a combined streak from separate maxima, a time interval for the peak, or a 2026 token total. Keep original images and all identifying text out of the site.

Public project READMEs and commit histories support the exhibits and engineering notes. Event projects do not prove placements or a complete submission count. Project demos and videos are optional outbound links. Their availability can change. No certification is claimed from writing study material.

### Adding data

Each metric has a unique `id`, a `platform`, a finite nonnegative `value`, a `unit`, a `period` key (a date interval, `lifetime` or `snapshot`), a nonempty `sources` array and a `status`. Status must be `verified`, `rounded`, `estimated`, `self-reported` or `planned`. Use `subsetOf` for a contained period of an existing total. Data notes list all records, including scope and status. Metrics for platforms listed in `story.tools` also appear in Building with AI.

Reconcile inputs privately by stable event ID before publishing one aggregate per measure, period and scope. Multiple source references describe provenance and never cause automatic addition. Prefer an authoritative full-period report over overlapping extracts. If no reliable union exists, omit the combined figure. Never add snapshots, percentiles or streaks. Leave missing metrics absent.

For ChatGPT, use an aggregate usage report that states the dates, product, token types and coverage. Keep API and Codex usage separate unless disjoint and comparable. A conversation export can support an explicitly labeled estimate of visible text tokens with a documented tokenizer. It cannot establish measured inference usage. Do not include raw conversations in this repository.

Project links use `demo`, `video` and `github` with HTTPS URLs. For screenshots, add sanitized local files under `public/media/` and use `screenshots` with paths such as `./media/example.webp`. Keep links that identify underlying accounts out of the public bundle. Use an approved neutral mirror for source links. All public data files are trusted editorial inputs. Do not paste raw imports or HTML into them.

Font licenses are included in `public/`.

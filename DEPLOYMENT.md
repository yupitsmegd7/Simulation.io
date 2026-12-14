# Deploy Fieldwork — Simulation Lab

**Repository:** [yupitsmegd7/Simulation.io](https://github.com/yupitsmegd7/Simulation.io) · **Production branch:** `main` · **Web root:** `dist/`

The [current Fieldwork site](https://rotor-flight-lab-3d.gouravduttagd7.chatgpt.site/) is already online. The steps below create a separate Vercel deployment from GitHub. Changes pushed to GitHub do not update the existing ChatGPT Site.

## 1. Import the repository into Vercel

1. Sign in at [vercel.com/new](https://vercel.com/new) and choose the team or personal account that should own the project.
2. Under **Import Git Repository**, connect GitHub if needed. Select **yupitsmegd7/Simulation.io** and click **Import**. If missing, give the Vercel GitHub app access to this repository.
3. Use a project name such as `fieldwork-simulation-lab`. Keep the root at the repository level so Vercel can read [vercel.json](vercel.json).
4. Confirm these settings, then click **Deploy**. The configuration file already sets the framework, build command and output directory.

| Setting | Value |
| --- | --- |
| Framework preset | Other |
| Root directory | `./` (repository root) |
| Production branch | `main` |
| Build command | Empty — skip the build |
| Install command | Leave at default; no packages are required |
| Output directory | `dist` |
| Start command | None |
| Environment variables | None |

**Choose the root only once.** Setting the root to `dist` as well as the output to `dist` would make the host look for `dist/dist`. There is no `npm run build` or `npm start` script.

## 2. Open and verify the site

Wait for **Ready**, click **Visit**, then copy the production URL from the project's **Domains** section. The home address ends in `/`, not `/dist`. If a host asks for a start file rather than a URL, use `index.html` inside the published directory.

| Address relative to the domain | Check |
| --- | --- |
| `/` | Home page, navigation and all four lab links appear. |
| `/drone.html` | The playground panel appears; test takeoff, component inspection and reset. |
| `/rover.html` | Drive across the terrain and expand a settlement unit. |
| `/football.html` | Move the ball, switch goals, take a shot and replay it. |
| `/valley.html` | Change weather and jump to a landmark. |

Refresh a lab URL directly and test fullscreen on a phone or laptop. Open the production link in a private browser window to check visitor access. Notebook entries use browser storage; they do not transfer between domains or devices.

## 3. Run locally before pushing updates

If you already have a clone, open its root and run `git pull --ff-only` on `main` instead of cloning it again.

```sh
git clone https://github.com/yupitsmegd7/Simulation.io.git
cd Simulation.io
```

On Windows with the Python launcher:

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory dist
```

On macOS or Linux:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Stop with Ctrl+C. The server only serves files; the simulations run in the browser.

## 4. Publish later changes

Edit the tracked files in `dist/`. With Node.js 22 or later, run the repository checks from the root in a second terminal:

```sh
node scripts/check.mjs
node tests/drone-action.test.cjs
git status --short
```

The checks cover scripts, pages, local links and simulation logic. They do not render WebGL. Once you have reviewed your changes, stage the intended files and push:

```sh
git add dist
git diff --cached --stat
git commit -m "Update Fieldwork simulations"
git push origin main
```

After Git integration is enabled, Vercel normally deploys changes on the production branch automatically. For a preview first, push a feature branch and inspect its preview URL before merging. Check the commit shown in **Deployments** against the commit on GitHub. If a release breaks the site, revert the offending commit on GitHub and redeploy the corrected branch.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| 404 at the home address | Check that the selected branch contains `dist/index.html`, the root is `./` and output is `dist`. Redeploy after changing settings. |
| Missing package.json or build script | Set the preset to Other and clear any custom install or build commands. |
| Home loads but the 3D view does not | Use a WebGL-capable browser with hardware acceleration. Check whether the browser can load Three.js 0.158.0 from `cdn.jsdelivr.net`. |
| Scene is slow | Select **Low** render quality and reload the lab. |
| GitHub changed but the site looks old | Check the linked repository, production branch and latest deployment status. Use the production domain rather than an old preview link. |

For another static host, publish the **contents** of `dist/` at the web root. No backend or database is required. If using GitHub Pages, branch publishing only offers the branch root or `/docs`; use a Pages workflow that uploads `dist` instead. This repository does not currently include that workflow.

Official references: [Vercel build settings](https://vercel.com/docs/builds/configure-a-build) · [Vercel configuration](https://vercel.com/docs/project-configuration/vercel-json) · [Git deployments](https://vercel.com/docs/git) · [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

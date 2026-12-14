# Fieldwork — Simulation Lab

An interactive 3D learning website by Gourav Dutta. Change conditions, observe the response, and understand the science behind it.

The aim is to show how systems respond to their environment through experiments you can control. The models are educational approximations, with explanations and limitations inside each lab.

[Open the live lab](https://rotor-flight-lab-3d.gouravduttagd7.chatgpt.site/) · [Deployment guide](DEPLOYMENT.md)

## Explore

| Lab | What you can do |
| --- | --- |
| Drone | Fly a quadcopter, change wind, explore five courses including the Discovery Playground, and inspect internal components. |
| Moon | Drive a rover over cratered terrain, explore a fictional settlement, and unfold vehicle and station components. |
| Football | Position the ball, aim at either goal, add defenders, and compare trajectories with wind, drag and spin. |
| Valley | Follow an unarmed team along a 3.57 km fictional mountain trail, jump between 20 landmarks, and change snow, visibility and daylight. |

Each simulation includes fullscreen controls, graphics presets, a browser-local field notebook and contextual learning panels. The valley is a fictional, non-combat environment, not a real geographic or tactical model.

## Run locally

This is a static HTML, CSS and JavaScript project. There is no build step, backend, account system, API key or package installation required.

From this folder, start a local web server with Python 3:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

On Windows, use `py -m http.server 8000 --bind 127.0.0.1 --directory dist`.

Open <http://localhost:8000>. Stop the server with Ctrl+C. You can also serve `dist` using your editor's static-server extension.

Use a modern browser with WebGL enabled. The 3D labs load Three.js 0.158.0 from jsDelivr, so they need an internet connection. Terrain and models are generated in JavaScript; there are no downloaded model packs.

## Project structure

| Path | Purpose |
| --- | --- |
| `dist/index.html` | Home and project introduction |
| `dist/drone.html`, `app.js`, `physics.js`, `knowledge.js` | Drone scene, flight model and component explanations |
| `dist/rover.html`, `rover.js`, `lunar-settlement.js` | Rover, lunar terrain and expandable settlement units |
| `dist/football.html`, `football.js` | Football experiment and controls |
| `dist/world-physics.js` | Shared rover and football models |
| `dist/valley.html`, `valley.js`, `valley-model.js` | Valley scene, walking animation and trail model |
| `dist/lab-three.js` | Shared 3D camera and scene helpers |
| `dist/shell.js`, `fullscreen.js`, `*.css` | Navigation, fullscreen and styling |
| `scripts/check.mjs` | JavaScript syntax and local asset checks |
| `dist/graphics.js`, `dist/expedition.css` | Shared graphics settings and field notebook |
| `dist/drone-world.js`, `dist/drone-action*.js` | Aviation park and fictional playground |
| `dist/lunar-expedition.js` | Lunar exploration activities |
| `vercel.json`, `DEPLOYMENT.md` | Static hosting configuration and deployment steps |

All application files are under `dist`. Despite its name, this folder contains the editable source, not generated build output. Edit it directly and keep it in Git. Relative links support deployment under a repository subpath.

## Check the project

With Node.js 22 or newer:

```sh
node scripts/check.mjs
node tests/drone-action.test.cjs
```

These commands check playground mechanics, JavaScript syntax, missing local HTML/CSS assets, duplicate HTML IDs and the main entry pages. They do not render WebGL scenes or replace browser play-testing.

Before a release, open all four labs and check movement, component selection, fullscreen, and narrow-screen controls on the devices you want to support. Dense scenes may run more slowly on older hardware.

## Deployment

Import `yupitsmegd7/Simulation.io` into Vercel with the repository root `./`, preset **Other**, no build command and output directory `dist`. The included `vercel.json` sets the static publishing defaults. See the [deployment guide](DEPLOYMENT.md) for setup, verification and troubleshooting.

## Models and limitations

- Drone flight uses a simplified dynamics and control model; it is not flight certification or hardware firmware.
- Lunar geometry is procedural. Station systems and deployment motions illustrate concepts rather than solve an engineered settlement design.
- Football motion uses simplified drag, Magnus force and collisions. Predictions are not calibrated to a particular match ball.
- Valley walking, terrain and weather are illustrative. Snow affects walking speed; the model does not calculate human physiology.

Detailed assumptions and science references remain available inside each simulation.

## Technology

Vanilla JavaScript, HTML, CSS, Canvas and WebGL through [Three.js](https://threejs.org/). The existing Three.js version is intentionally preserved for compatibility with the current scenes. Upgrading it should include a browser pass across all labs.

# Crossly editor

The web editor of Crossly, an open-source tool for designing cross-stitch patterns and keeping traditional embroidery as digital cultural heritage. It is one of the Crossly repositories: see the [hub](https://github.com/textyly/crossly) for the whole picture.

A pattern is not a picture of coloured squares. It is the path of the needle, so the editor shows the front and the back of the fabric and keeps how a piece was made.

It runs in the browser, in plain TypeScript with no framework. The browser downloads one script, and the editor calls the Crossly services (Auth, Preferences and Patterns) at the same address it was served from.

## What works today

The grid: drawing with the needle, thread colours, zoom, moving the fabric, undo and redo, and the front and back views side by side. Watch plays the pattern being stitched from a blank fabric and follows the needle, with pause, single steps, a progress bar you can drag to any step, a choice of speed and both sides. A pattern is saved to the Patterns service while you work, and the latest one opens again when you come back, under a name you can change. You can sign in with Google to keep your patterns under your account. Choosing another saved pattern and sharing are not connected yet: [`PLAN.md`](PLAN.md) lists the steps.

## Known bugs

- **On a phone the pattern name stays wide after renaming.** Touching the grid does not take the focus from the name box, so it does not shrink as it does with a mouse. The likely causes are that the grid prevents the default action of touch events ([`touch.ts`](src/code/canvas/input/touch/touch.ts)), and that a touch screen keeps `:hover` on the last thing tapped, which also widens the box ([`styles.css`](src/styles/styles.css)). Drawing, moving and zooming by touch depend on the first, so check them on a real phone after a fix.

## Build it first

After cloning, open this folder itself in VS Code (not a folder above it) and press **Ctrl+Shift+B** and choose `build:tests`. In a terminal it is:

```
npm run build:tests
```

It installs the packages, type-checks and bundles the editor, and compiles the tests, so type errors show in the **Problems** panel. It needs Node 26, the version CI and the image use, not Docker.

## Run it

You also need Docker running.

```
npm start
```

It builds the editor, starts the whole stack with Docker Compose, and then watches your changes: a saved file rebuilds the bundle and reloads the page. The stack is the Auth, Preferences and Patterns services, each with its own database, and a gateway that serves the editor and forwards `/api/v1/...` to the services, like the cluster does.

Open `http://localhost:5000`. To debug, keep `npm start` running, choose **debug** in the **Run and Debug** panel and press **F5**. Breakpoints work in the `.ts` files.

To stop everything that `npm start` started, run `npm stop`: it ends the watcher and stops the stack, and your data stays. To delete the stack with its data, run `docker compose down -v`. To start only the stack, run `npm run services`.

## Sign in locally

Without this the editor works as for a guest, and the sign-in button leads to an error from the Auth service.

1. In the [Google Cloud Console](https://console.cloud.google.com/auth/clients), create an OAuth client of the type **Web application** with `http://localhost:5000/api/v1/auth/callback/google` as its authorised redirect URI. A new address can take a while to start working.
2. While the Google app is in testing, add your address under **Audience** as a test user.
3. Copy [`.env.example`](.env.example) to `.env` and fill in the client ID and the secret. Git and the image build ignore `.env`.
4. Run `npm start`. If the stack is already running, `npm run services` hands it the new values.
5. Open `http://localhost:5000`, in a normal browser and under that name, not `127.0.0.1`. Choose **Account**, then **Sign in with Google**.

Worth trying: a first sign-in keeps what you drew as a guest, signing out leaves an empty grid, and signing in to an account that already has patterns switches to it, while what you drew as a guest stays with the guest. `docker compose down -v` deletes the local accounts and patterns.

## Test it

```
npm test
```

It builds everything first and needs nothing running. See [`tests/`](tests/README.md).

## Settings

The editor has no settings to supply. It calls the services at relative addresses (`/api/v1/auth`, `/api/v1/preferences`, `/api/v1/patterns`), so the same image works on a laptop and in a cluster. How wide a dot is, how much a zoom step changes, how often a pattern is saved, what a new pattern is called and the like are values in [`src/code/config/`](src/code/config/factory.ts).

## Where to look

| Folder | What is there |
|---|---|
| [`src/`](src/README.md) | the editor's code |
| [`tests/`](tests/README.md) | the tests |
| [`deploy/`](deploy/README.md) | how it is deployed to Kubernetes |
| [`.github/workflows/`](.github/workflows/README.md) | what CI checks and publishes |
| `docker/` | the web server of the image (`nginx.conf`) and the gateway of the local stack (`gateway.conf`) |
| `scripts/` | the bundle, the copy of the static files and the file watcher |
| `compose.yaml` | the local stack that `npm start` runs |
| `.env.example` | the values of `.env`, which only local sign-in needs |

To change something, read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[Apache-2.0](LICENSE)

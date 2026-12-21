# Plan

What is left to make the editor usable. The grid works and the latest drawing comes back, but another saved drawing cannot be chosen yet and most screens are empty.

## Decisions

- A minimal UI in plain TypeScript, without a framework: fast to serve and simple to read. Windows use the browser's `<dialog>`.
- `esbuild` builds one script file. The editor ships no third-party code.
- The grid stays. The code around it changes.
- A new visitor lands on a blank grid.
- A drawing is saved automatically.
- The services are called at `/api/v1/...` on the editor's own address (hub decision 0002).
- Layers: menus, dialogs and the canvas never call a service. Handlers connect them through events to stores (session, pattern), and the stores use the clients. A repository converts between the grid's drawing and the data model and validates it. A store keeps requests in order and decides what each error means.
- The backend is used lazily. No guest is created until there is something to keep: the first stitch segment, not the first click. A returning visitor is recognised with `GET /me`, which writes nothing.

## Steps

### 1. Make it start

- [x] `esbuild` bundles the editor into one script file: 96 files and 58 KB compressed became 1 file and 19 KB. `tsc` only checks the types and compiles the tests. The bundle also lets the stores import the contracts package by name.
- [x] The grid draws at once, and drawing works when the services are not there. Only a lookup of the session runs in the background; a guest is created at the first stitch segment.
- [x] Relative addresses, and Docker Compose (`npm start`) running the services and a gateway that serves the editor's files, all behind one address, `http://localhost:5000`.
- [x] Clients for auth, preferences and patterns, with unit tests, checked against the real services. The latest contract packages. The console commands and the unused service code are removed.
- [x] A session store: on load it recognises a returning visitor without writing anything and rolls their session forward, it creates a guest only when asked (`ensure()`), it reads the result of a sign-in, and it reports a lost session (`401`) without creating a new guest.
- [x] CI and the deployment manifests like the other repositories: `main` protected, a vulnerability scan, a smoke test that runs the image the way the cluster does, `/health` and `/ready`, and the manifests in `deploy/`.
- [x] `README.md`, `CONTRIBUTING.md`, `AGENTS.md` and the READMEs of `src/`, `tests/`, `deploy/` and the workflows like the other repositories, and a test that the links in them work. The READMEs of the folders inside `src/code/` are not written yet.
- [x] The ingress and the Flux Kustomization of the editor are named like the services' (`crossly-ui`).
- [x] Deployment, by whoever operates an instance: one public address for the editor and the services.

Done when a fresh clone starts with one command and shows the grid with the services behind the same address.

### 2. Keep your work

The editor connects to the services first, so that a person can come back to what they drew.

- [x] The bugs that would corrupt what gets saved are fixed, each with a test: thread width 10 was read as 12, drawing on a loaded pattern added a stitch nobody drew, and changing the colour without drawing left empty paths.
- [x] A patterns repository converts the grid's drawing to the data model and validates it. A pattern store sends one request at a time and keeps a failed save for the next round. Right before its first save it asks the session store for a session, which is what the first stitch segment triggers.
- [x] Saving automatically: every 10 seconds, when something changed. The interval is in `ConfigFactory`.
- [x] A returning visitor's most recent pattern opens by itself. A loading layer blocks the editor meanwhile, for a limited time.
- [ ] Showing whether the drawing is saving, saved or not saved.
- [ ] What happens when the session is lost while drawing.
- [ ] A new pattern with a chosen size. Today it is always 1100 x 1100.
- [x] The open pattern is renamed in the box beside the menus.
- [ ] The list of patterns: open, rename and delete, 20 at a time.

Done when a reload brings the drawing back.

### 3. Google sign-in

- [x] Signing in and out. The drawing is saved before the page is left.
- [x] Asking before switching to an existing account (`?signIn=confirm`), and saying when a sign-in fails (`?signIn=failed`).
- [ ] The sign-in button as Google publishes it, with its logo.
- [ ] A page saying what is kept about a person, since the Auth service keeps the email address.
- [ ] When a visit finds no session but this browser has signed in before (cookies cleared, a year away, an expired session), offering "Sign in to see your patterns" before the person starts drawing. The browser keeps one flag in its local storage for this, with nothing secret in it.

Done when a person signs in and keeps their patterns.

### 4. Look and phone use

- [ ] The colour window fits a small screen.
- [ ] The thread list does not depend on hovering.
- [ ] Real default threads instead of the test ones.
- [ ] The Patterns, Account and Share windows have content.
- [ ] The YouTube and Facebook buttons lead to the project's own channel and page, with the logos as their owners publish them.
- [x] Watch: the drawing is stitched from a blank fabric on a screen over the editor, and the view follows the needle.
- [x] Watch can be paused, restarted, stepped and sped up or slowed down, and shows its progress and both sides.
- [x] Dragging the progress bar in Watch.
- [ ] Zooming in Watch, if people ask for it.

Done when a pattern can be drawn and saved on a phone.

### 5. Protect the core

- [x] The first tests of how stitching behaves: drawing and the side of each segment, undo and redo, changing the thread, and loading a pattern and drawing on.
- [ ] More tests, written before the model changes: moving, zooming and the preview under the cursor.
- [ ] One pattern model that the stitches and the preview under the cursor both draw from. Today the logic is written twice.
- [x] Undo failed after the grid was moved, when the previous point was off the screen. It happened in the editor and in Watch.
- [ ] A stitch longer than the screen disappears when both of its ends are off screen, although its middle crosses the view. A segment is drawn only if one of its ends is visible (`src/code/canvas/drawing/raster/stitch.ts`). To see it, stitch from one side of the grid to far beyond the other, then move the grid until neither end shows.
- [x] Threads with the same colour and width are saved as one, so a name is lost. A thread is now told apart by name, colour and width.
- [x] The validator never checks the Y coordinates. It now checks both, quickly, and names the first bad one. A drawing with no paths is valid, so undoing everything can still be saved.

Done when the tests pass with one model.

## Later

- [ ] One shared library for the pattern types and their validation, used by the editor and the patterns service.
- [ ] Telemetry from the editor, connected to the services' traces.
- [ ] Converting and parsing big patterns in a Web Worker, after timing them.
- [ ] The settings in `ConfigFactory`, such as the save interval, served by a settings service.
- [ ] Sharing a pattern by link.
- [ ] Preferences, such as the theme, kept with the preferences service.

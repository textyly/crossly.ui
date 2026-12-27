# Instructions for AI assistants

1. Read [README.md](README.md), then [CONTRIBUTING.md](CONTRIBUTING.md). Both apply to you as they do to people.
2. Read [`PLAN.md`](PLAN.md): it says what is done and what comes next.
3. Before changing a folder, read its `README.md` if it has one.

In addition:

- **Never commit or push on your own.** Show the change, and wait for an explicit yes for that commit. A yes does not carry over to the next one. The same goes for opening or editing a pull request.
- Ask before changing GitHub settings, a live cluster or anything else outward-facing.
- Never name a particular operator's cluster, domain or hardware in this repository. Write "the cluster" or "the operator".
- Do not invent commands. Look in `package.json` and the workflows.
- Treat changes to this file, `CLAUDE.md` and `CONTRIBUTING.md` as code: they steer other people's assistants.

## Architecture rules worth knowing

- **Virtual versus drawing canvases.** A virtual canvas holds all geometry and state and never draws. A drawing canvas only renders what the virtual canvas notifies it about and knows nothing about grid maths.
- **Layers.** Menus, dialogs and the canvas never call a service. Handlers connect them to stores, and stores use the clients in `src/code/backend/`, for saved patterns through `src/code/stores/patterns/`.
- **One login at startup.** The editor calls `POST /login` once when it starts, so every visitor has an account, a guest until they sign in. The account store is created after that login and keeps its answer. It has no state that changes.
- **The pattern.** A pattern is an ordered list of needle paths, each a sequence of dot indexes, not named stitches. A path starts at the back, and its segments alternate back and front, so adding or removing one point flips the side of every later segment. The fine grid has `2 * columns - 1` by `2 * rows - 1` dots: even indexes are visible holes and odd indexes lie between them. Do not classify stitches anywhere in the editor.
- **The data model and its rules** come from `@textyly/crossly-private-persistence-contracts`. Do not write a second copy of a rule.
- **One address.** The editor calls `/api/v1/<service>` at its own address, with relative URLs. Do not add a service address or a CORS setting.
- **Identity.** The session is an httpOnly cookie. Do not move it into JavaScript-readable storage. For now a `401`, like any error from a service, simply fails the call: nothing logs in again or creates a new guest. Read [decision 0007](https://github.com/textyly/crossly/blob/main/docs/decisions/0007-identity-and-sessions.md) before changing sign-in.
- **No framework, one bundle.** `scripts/bundle.js` bundles `src/code/main.ts` into `dist/code/main.js`. Packages the page needs by name are bundled in; `tsc` only checks types and compiles the tests.
- **Image and manifests.** Every merge to `main` publishes the image and `deploy/` to the cluster. Keep the names of the CI jobs `test` and `image`.

## Keep this file short

Record durable facts and rules, not history or what the code already shows.

# Tests

Mocha and chai.

One question decides where a test goes: does it need something running? No: it is a unit test. Yes: it is an integration test, and the editor has none yet.

| Kind | Folder | What it covers | Needs | Command |
|---|---|---|---|---|
| Unit | `unit/backend/` | the clients of the services, with a fake `fetch`: addresses, bodies, errors, the timeout, and the gzip of a pattern | nothing | `npm test` |
| Unit | `unit/stores/` | the account store: that it is created after the login, what it holds, and that signing in and out reach Auth. The config store: that it is created after the configuration is loaded. The patterns store: what it lists, sends and gives back, and that it passes on nothing the rules refuse. The current pattern store: when it saves, what it sends, the name it sends it under, that an opened pattern is updated and not copied, that a running save is waited for, and what it does after a failure | nothing | `npm test` |
| Unit | `unit/handlers/` | that a change of the canvas reaches the store, when the pattern is saved, that the buttons of the player reach it, that a new name reaches the store, and what the Account window shows and does | nothing | `npm test` |
| Unit | `unit/canvas/` | how stitching, loading and undo behave, when the view moves to a point, the box around a pattern, that the grid is painted again on return, and what a canvas starts with and leaves behind, with fake parts | nothing | `npm test` |
| Unit | `unit/loading/` | that the loading layer blocks the editor and gives it back | nothing | `npm test` |
| Unit | `unit/player/` | what the player does when it opens, closes, jumps, changes size and its buttons are pressed, and how fast it plays | nothing | `npm test` |
| Unit | `unit/animation/` | the steps of a playback: that each point is brought into view, how far it is, whether it is playing, and the pattern up to a step | nothing | `npm test` |
| Unit | `unit/menu/` | what the box of the pattern name keeps and what it brings back | nothing | `npm test` |
| Unit | `unit/dialog/` | reading the thread width of the colour window | nothing | `npm test` |
| Unit | `unit/data-model/` | the converter between the canvas pattern and the data model, including that everything it makes passes the shared rules | nothing | `npm test` |
| Unit | `unit/config/` | the configuration of the editor | nothing | `npm test` |
| Unit | `unit/documentation.test.ts` | that the links in the documentation work | nothing | `npm test` |
| Smoke | in [`../.github/workflows/`](../.github/workflows/README.md) | the built image, started read-only and called | GitHub | runs on every pull request |

Inside `unit/`, a folder per part of the editor. The grid is tested for stitching only: the last step of [`../PLAN.md`](../PLAN.md) adds the rest before the code changes.

`npm test` builds everything first. To run the tests without the full build, run `npm run compile:tests` and then `npx mocha 'dist-tests/tests/**/*.test.js'`, as CI does.

To try the editor against the real services, run `npm run services` and open `http://localhost:5000`. See [`../README.md`](../README.md).

## Debugging in VS Code

Choose **debug tests** in **Run and Debug** and press **F5**. It builds first, and there is no time limit while you stop at breakpoints.

To run a single test, change its `it(` to `it.only(` while you work.

## Rules for this folder

- A test never depends on what another test left behind.
- A client is tested with a fake `fetch` and the real compressor. A store is tested with a fake client. Nothing in `unit/` opens a socket.

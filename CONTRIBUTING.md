# Contributing

How code and documentation are written here. It is the same for people and AI assistants. A rule that matters to one folder only is in that folder's `README.md`.

## Code

- **Parts of the page never call a service.** Menus, dialogs and the canvas only raise events. A handler connects them to a store, a store decides what a result or an error means, and the clients in `src/code/backend/` make the requests.
- **Every visitor logs in once at startup.** The editor calls `POST /login` when it starts, and a visitor with no account becomes a guest. Nothing else in the editor creates a guest.
- **A virtual canvas holds the geometry and the state and never draws.** A drawing canvas only renders what a virtual canvas tells it and knows nothing about grid maths. Keep that separation.
- **One type for one thing.** The pattern data model and its rules come from `@textyly/crossly-private-persistence-contracts`, and the answers of the other services from their contracts packages. Do not copy them.
- **The session stays in its httpOnly cookie.** Do not move it into storage that JavaScript can read.
- **Simplest thing that works.** Add a layer, a library or a tool when there is a real need. The editor has no framework, and it ships only its own code and its own packages.
- **Forward only.** A problem in production is fixed with a new pull request. No rollbacks and no feature flags.
- **No secrets in git.**

The older code of the grid (`canvas/`, `menu/`, `dialog/`, `animation/`) was written before the rules below and still has comments and long files. Bring it in line when you change it, and do not rewrite it for its own sake.

## Implementation

How we implement code.

### 1. Code explains itself

**Strive for no comments.** When one seems needed, change the code until it is not:

- **Name things for what they mean**, so the line reads like a sentence.
- **Give a step its own function**, named after what it does, instead of announcing it above a block.
- **Give a number or string a named constant** when the value does not explain itself, with its unit: `timeoutMs`, not `timeout`.

**The exception** is a hack, a quick fix, or business logic too complex for names to carry. Such a comment says why, never what, fits on one line and starts with `HACK:` or `WHY:`:

```ts
// HACK: what forces this, and when it can be removed
// WHY: the business rule behind it
```

A longer explanation goes into the folder's `README.md`.

The `# syntax=` line in the `Dockerfile` and the version labels next to pinned actions are fine too.

### 2. Imports go from short to long

One import per line, the shortest line first. Import from a file only once.

```ts
import { Base } from '../../general/base.js';
import { Messaging1 } from '../../messaging/impl.js';
import { HttpError } from '../../backend/http/httpError.js';
```

TypeScript uses ES modules, so relative imports end in `.js`.

### 3. Name it, then pass it

Put a new object or a result in its own variable, then pass the variable. Do not create it inside the brackets of another call. Keep lines shorter and easier to understand.

Fine inside the brackets: a callback, `.bind(this)`, a call with no arguments, and plain strings and numbers.

```ts
const auth = new AuthClient(http, window);
const preferences = new PreferencesClient(http);
const backend = { auth, preferences };
```

### 4. Keep types and constants apart from the logic

Each folder has its own `types.ts` for types and interfaces and `consts.ts` for constants. Create a file only when there is something to put in it. A class with logic stays in its own file. Tests follow this too.

### 5. Write behavior as methods

In a class, write what it does as methods, not as arrow functions stored in properties. When you hand a method to someone else, bind it so it keeps its object. `.bind(this)` is fine inside the brackets of a call:

```ts
const unsubscribe = this.canvas.onChangeFabric(this.handleCanvasChangeFabric.bind(this));
```

### 6. Prefer classes where they make sense

Use a class when code has something to hold or share: state, a connection, or functions that keep passing the same values to each other. Keep a plain function when it takes its input, returns a result and holds nothing.

### 7. Order inside a file and a class

In a `types.ts`: imports, types, interfaces, enums, function types, utility types, and the export statements last.

In a class: fields first, then methods. Inside each group, public first, then protected, then private. Methods that subscribe to events (`on...`) come last.

### 8. Keep the drawing loops flat

The code that redraws the grid runs for every visible dot. Do not create an object, a class or an array per dot or per thread there: use the typed arrays in `canvas/utilities/arrays/`, and keep a hot loop in one function even when it is long. A comment says so where it matters.

## Common changes

These touch several folders.

**Call a service.** Add the method to its client in `src/code/backend/`, with a unit test that uses a fake `fetch`. Let a store call it and decide what a failure means, and let a handler connect the store to the page. A call about saved patterns goes through the patterns store in `src/code/stores/patterns/`. See [`src/`](src/README.md).

**Add a button or a dialog.** Add it to `src/index.html`, give it a class in `menu/` or `dialog/` that raises an event, and connect it in a handler in `handlers/`.

**Change the pattern data model.** It lives in the contracts of the patterns service, together with its version and its validation rules. Change it there first. This repository takes the new version by raising `@textyly/crossly-private-persistence-contracts` in `package.json`.

**Change how the image is built or served:** read [`.github/workflows/`](.github/workflows/README.md) and [`deploy/`](deploy/README.md) first. The probes and the `/health` and `/ready` locations of `docker/nginx.conf` change together.

## Before a pull request

- `npm test` passes. It needs nothing running.
- The page still starts with `npm start`, if you changed anything the browser runs.
- Every document that your change affects is updated.
- The pull request goes to `main`, and every merge to `main` goes to production. `main` requires the checks `test` and `image`.

## Documentation

- **All documentation stays up to date.** A change that makes any of it wrong fixes it in the same pull request, however far from the code it is.
- Each `README.md` describes its own folder and leads one level down, so a reader goes from the root to the code step by step. It may point to a neighbouring file, but does not describe it.
- Say where something is and why. The code says how.
- Do not write down what a file already shows (settings, versions) or the current state of something. Point to the file or give the command.

# The editor's code

`index.html` is the page, `styles/` and `icons/` dress it, and `code/` is the TypeScript that becomes the one script of the page. [`../scripts/bundle.js`](../scripts/bundle.js) bundles it from `code/main.ts`, which only starts `code/startup.ts`.

The YouTube and Facebook logos in `icons/` belong to their owners and come from their brand pages. The license of this repository does not cover them.

## How a click travels

```
startup.ts              creates the pieces, opens the latest pattern and connects them
canvas/input/           turns pointer, wheel and touch events into positions, and says when to paint again; the player's only moves the fabric
canvas/virtual/         holds the geometry and the state: which dot, which stitch, how far zoomed
canvas/drawing/         renders what the virtual canvases tell it: raster for fabric and stitches, SVG for the cue
canvas/crossly/         ties the layers into one canvas and builds it from the page, with its pattern
menu/ and dialog/       the buttons and windows of the page; they only raise events
player/                 the screen over the editor that plays the pattern, on canvases of its own
loading/                the layer that blocks the editor while it starts
handlers/               connect menus, dialogs, the canvas and the save timer to the stores and each other
stores/                 decide what a result or an error means; stores/patterns/ is the way to the saved patterns: give and take patterns, converted and checked
backend/                the clients of the services: requests and nothing more
```

A part of the page never calls a service. A handler passes its event to a store, and the store uses a client. For saved patterns the store goes through the patterns store, which uses the client.

A handler does nothing until `startListening()` is called, and stops when it is disposed.

At the start the editor is blocked while the latest saved pattern is looked for, so that nothing is drawn which the pattern would then replace. When there is no saved pattern it opens an empty one. An error from a service stops the start. Nothing is saved for an empty pattern until a stitch is drawn.

A canvas is created with its pattern and is not reused: what shows another pattern is a new canvas, and the old one is disposed. So nothing has to be reset, and nothing is left over. The editor creates its canvas once it knows the pattern: the latest saved one, or an empty one when none is saved. Only then does it connect the handlers that hold a canvas. The player takes a new one every time it opens, restarts or jumps to a step. Loading places stitches but draws no needle, so after a jump the player takes the last steps again.

A phone may throw away the picture of a canvas while it sleeps, and the grid then looks empty although the pattern is still there. So the input asks for the grid to be painted again when the page becomes visible or the browser restores a canvas. The browser does not pass the restore event up from a canvas, so it is caught on its way down.

## Where the rest is

| Folder | What it is for |
|---|---|
| `canvas/utilities/` | the typed arrays that hold dots and thread paths, so a redraw creates no objects and the box around a pattern |
| `data-model/` | turns the canvas pattern into the pattern data model and back |
| `pattern/` | what a pattern is for the editor: its name, its fabric and its stitches |
| `animation/` | plays a pattern back on the canvas, stitch by stitch, says how far it is and cuts a pattern at a step |
| `config/` | the numbers of the editor: spacing, dot and thread sizes, zoom steps, how often a pattern is saved and how fast it plays |
| `messaging/` | the small event channels that the layers talk through |
| `general/` | the `Base` class: an object that can be disposed and unsubscribes what it listened to |
| `asserts/` | the checks that throw with a clear message |
| `utilities.ts/` | helpers for finding elements of the page |
| `types.ts` | the few types that every layer shares |

## Rules for this folder

- A layer talks to the next one through an interface, declared in its `types.ts`.
- `startup.ts` only wires and starts. A job gets its own class or file.
- The virtual canvases never draw, and the drawing canvases know no grid maths.
- A client in `backend/` has no state and makes no decision about an error. The status is in the `HttpError`, and a store decides.
- The pattern data model and its rules come from the contracts package. Do not write a second copy.

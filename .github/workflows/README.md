# CI workflows

| File | Runs on | What it does |
|---|---|---|
| `ci.yml` | every pull request and every merge to `main` | `test` type-checks, bundles and runs the unit tests. `image` builds the image, starts it read-only and calls it, scans it and checks the manifests. On a merge it also publishes the image and the manifests |

## Rules for this folder

- **Do not rename the jobs `test` and `image`.** `main` requires checks with these names, so a renamed one blocks every merge.
- Actions are pinned to a commit, with the version in a label beside it.
- The smoke test runs the image the way the cluster does: read-only, with `/tmp` writable, and not as root.
- The scan fails on a high or critical vulnerability that already has a fix. Update the dependency or the base image; do not switch the scan off.

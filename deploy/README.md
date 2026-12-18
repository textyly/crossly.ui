# Deployment

The Kubernetes manifests of the editor, for whoever operates an instance. Every merge to `main` publishes them next to the image as the OCI artifact `ghcr.io/textyly/crossly-ui-manifests`.

## What the cluster must provide

- A namespace named `crossly`.
- An ingress controller. The Ingress answers `/` on `crossly.localhost`; the operator sets the real host.
- The services answer `/api/v1/...` on the same host, so the editor needs no address for them.
- Nothing else. The editor has no database, no Secret and no configuration.

## What runs

- Two replicas of one container that listens on port 8080 and runs as a user that is not root, with a read-only file system and a writable `/tmp`. It is the official `nginx` image with our own `docker/nginx.conf`, which keeps the process id file and the temporary folders in `/tmp`.
- nginx answers `/health` for liveness and `/ready` for readiness itself, so they check only the editor.
- Shutting down waits 5 seconds first, so the Ingress stops sending requests before nginx stops.

## How it gets deployed

CI sets `newTag` in `kustomization.yaml` to the tag of the new image, publishes this folder as an artifact and tags it `main`. The operator's Flux follows that tag. In the repository `newTag` stays `main`.

## Rules for this folder

- Keep the names `deployment.yaml`, `service.yaml`, `ingress.yaml` and `kustomization.yaml`, like the other repositories.
- The probes and the nginx locations `/health` and `/ready` change together. A probe on a path nginx does not answer keeps the pods from becoming ready.
- Keep `kubectl kustomize deploy` rendering. CI checks it.

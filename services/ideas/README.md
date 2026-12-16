# Website idea intake

This is the source of the public intake worker used by [the idea form](../../contribute/index.html). GitHub Pages serves only the static client. The worker deploys separately, with a dedicated private R2 bucket bound as `BUCKET`. Never put credentials in Pages or Git. The server needs no GitHub write credential.

Run `node --test services/ideas/worker.test.mjs` from the repository root with Node.js 22+. Tests run offline with ephemeral signing keys and an in-memory bucket. The repository-wide `node --test` also exercises the [GitHub importer](../../scripts/publish-ideas.mjs).

- `POST /ideas` accepts an explicitly public display name and suggestion. A 202 response contains a receipt ID, not an issue number.
- `GET /health` checks the storage binding without listing records.
- `GET /queue` and `POST /ack` require a signed GitHub Actions identity for the named repository, main branch, workflow and audience. The importer checks for existing issue markers before publishing and acknowledges delivered records only.
- The [moderation and security notes](../../SECURITY.md#public-idea-submissions) explain how to stop publication. Never use the live queue to test synthetic suggestions.

For a fork, use an isolated worker and storage bucket. Change the allowed origin, project, repository ID, workflow reference and matching audience in both services. Update the client endpoint, content security policy and integration checks. Keep the scheduling guard scoped to your fork. To release a worker change, deploy the reviewed module as the worker entry point, preserve the bucket binding and verify the live access checks. A Pages deployment alone does not update the worker.

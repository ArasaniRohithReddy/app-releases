# Contributing to GuruDrona

GuruDrona's **code** lives in the
[GuruDrona repository](https://github.com/ArasaniRohithReddy/GuruDrona);
this hub publishes its builds and documentation. Please route accordingly:

- **Code contributions go to the source repository** (it is public):
  follow that repo's `CONTRIBUTING.md` for upstream-shared areas and
  `docs/gurudrona.md` for the GuruDrona additions.
- **Hub issues** (broken download, wrong checksum, site docs): open an
  issue [here](https://github.com/ArasaniRohithReddy/app-releases/issues/new/choose).
- **Docs improvements** for the product guides mirrored under
  `products/gurudrona/` are welcome here — keep them in sync with the
  source repo's behaviour, and run `npm run build:docs` plus `npm test`
  before pushing.
- **Core LearnHarness changes** belong upstream
  (<https://github.com/amosblomqvist/learnharness>); GuruDrona picks them
  up via its weekly upstream sync.

## No secrets, ever

Never paste API keys, tokens, learning records or private data into an
issue, PR or doc example. Redact first; revoke anything exposed.

## Licensing

GuruDrona is licensed under [AGPL-3.0](LICENSE). By contributing you agree
your contribution is licensed under the same terms. Help and conduct route
through the hub's [SUPPORT.md](../../SUPPORT.md) and
[CODE_OF_CONDUCT.md](../../CODE_OF_CONDUCT.md).

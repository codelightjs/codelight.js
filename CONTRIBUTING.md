# Contributing

Thanks for helping. Bug reports with a short code sample that's coloured wrongly are the most useful thing you can send.

## Setup

```sh
npm install
npm test          # tests
npm run typecheck # types
npm run build     # es/, lib/ and build/
npm run demo      # build, then copy the browser files into demo/ (open demo/index.html)
```

## Adding or fixing a language

1. Add or edit a file in `src/languages/`. Most languages are a `defineLanguage({ … })` call: keyword lists, comment markers, string delimiters, and a few regex `rules` for anything special.
2. Register it in `src/languages/index.ts`, and add aliases in `src/lib/registry.ts`.
3. Add a realistic sample to `test/samples.ts` and expectations to `test/languages.test.ts`. The stream tests then check automatically that streaming it in any chunk sizes gives the same result as highlighting it at once.
4. List it in `SUPPORTED_LANGUAGES.md`.

Rules of thumb:

- Lines are tokenized one at a time. Anything that spans lines (block comments, multi-line strings) must go through `blockComment` or a `multiline` string, so its state carries to the next line.
- Prefer leaving something plain over colouring it wrongly.
- Keep it small. Every language ships in every build.

## Pull requests

- One change per pull request, with tests.
- `npm test` and `npm run typecheck` must pass.
- Don't commit `es/`, `lib/`, `build/`, or the browser files `npm run demo` copies into `demo/`.
- Documentation lives in `docs/`. Update it with any change to the API.

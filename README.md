# Vite 8.4.1: direct `load` / `transform` hook calls fail type checking

Minimal reproduction with the unmodified npm releases of `vite@8.4.0`,
`vite@8.4.1`, and `typescript@5.9.3`.

Vite 8.4.1 ([vitejs/vite#24257](https://github.com/vitejs/vite/pull/24257))
changed the `options` parameter of the `load` and `transform` hooks in the
`Plugin` type from optional to required. Code that calls one of these hooks
directly without `options` type-checks with Vite 8.4.0. With Vite 8.4.1, the
same code fails with `TS2554`. Plugin unit tests, and tools that run a module
through a plugin, often call hooks like this.

## Run

Requires Node.js 22.12.0 or later and npm. The checked-in `.node-version`
selects Node.js 24.22.3.

```sh
git clone https://github.com/why-reproductions-are-required/vite-plugin-hook-options-required.git
cd vite-plugin-hook-options-required
npm ci
npm run repro
```

[`src/vite-8.4.0.ts`](src/vite-8.4.0.ts) and
[`src/vite-8.4.1.ts`](src/vite-8.4.1.ts) contain the same code. The first file
imports `Plugin` from `vite@8.4.0` (installed as the npm alias `vite-8.4.0`).
The second file imports `Plugin` from `vite@8.4.1`. Each file defines a plugin
and calls its `load` and `transform` hooks without the `options` argument.
[`repro.mjs`](repro.mjs) runs `tsc --noEmit` and prints the errors of each file.

## Observed behavior

```text
typescript 5.9.3, node v24.22.3

vite 8.4.0: 0 error(s)

vite 8.4.1: 2 error(s)
  src/vite-8.4.1.ts(19,38): error TS2554: Expected 3 arguments, but got 2.
  src/vite-8.4.1.ts(20,54): error TS2554: Expected 4 arguments, but got 3.

Reproduced: the hook calls type-check with vite 8.4.0 and fail with vite 8.4.1.
```

The reproduction exits with code 0 when it confirms the problem. When the hook
calls give the same result with both versions, it prints `Not reproduced` and
exits with code 1.

The GitHub Actions workflow runs the reproduction on Linux, macOS, and Windows.

## Relevant upstream code

The `load` and `transform` hook types in
[`packages/vite/src/node/plugin.ts`](https://github.com/vitejs/vite/blob/19d86c3ce630949e2db456cced912d61a35f2ec8/packages/vite/src/node/plugin.ts#L155-L187)
declare `options` as a required parameter. In Vite 8.4.0, the parameter was
`options?`.

`LoadExtraOptions` requires `rawId` and `attributes`. `TransformExtraOptions`
requires `moduleType`, `rawId`, and `attributes`. Rolldown's own `Plugin` type
(rolldown 1.3.4) already declares these parameters as required.

A caller can pass an options object. On Vite 8.4.1, this type-checks:

```ts
load.call(ctx, id, { rawId: id, attributes: {} })
transform.call(ctx, code, id, { moduleType: 'ts', rawId: id, attributes: {} })
```

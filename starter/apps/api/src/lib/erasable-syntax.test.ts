// The assertion is the directive below, checked by `pnpm check:types`: Node runs this service
// by stripping types, so syntax it cannot strip must fail the typecheck, not the boot.

import { expect, it } from "vitest";

// @ts-expect-error - without `erasableSyntaxOnly` this compiles and the directive is the error
enum NotErasable {
  Member,
}

it("documents that vitest itself would have accepted the enum", () => {
  expect(NotErasable.Member).toBe(0);
});

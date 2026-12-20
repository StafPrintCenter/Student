import { expect, test } from "bun:test";

import { hasUnlockedAccess, minAccessAmount, remainingToUnlock } from "./utils";

test("le contenu s'ouvre à partir d'un quart du prix de la formation", () => {
  const training = { price: 250000 };
  expect(minAccessAmount(training)).toBe(62500);
  expect(hasUnlockedAccess({ amount_paid: 62499 }, training)).toBe(false);
  expect(hasUnlockedAccess({ amount_paid: 62500 }, training)).toBe(true);
  expect(remainingToUnlock({ amount_paid: 15000 }, training)).toBe(47500);
});

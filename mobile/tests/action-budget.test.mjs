import test from "node:test";
import assert from "node:assert/strict";
import { actionPage } from "../src/mesh/actionPage.mjs";

test("one decision screen never has more than three actions including navigation", () => {
  for (let count = 0; count < 100; count++) {
    const actions = Array.from({ length: count }, (_, i) => String(i));
    for (const routeBack of [false, true]) {
      const reservesBack = routeBack || count > 3;
      const reached = [];
      for (let i = 0; ; i++) {
        const current = actionPage(actions, i, reservesBack);
        assert.equal(current.page, i);
        const visibleActions = current.visible.length + Number(current.more) + Number(routeBack || i > 0);
        assert.ok(visibleActions <= 3);
        reached.push(...current.visible);
        if (!current.more) break;
      }
      assert.deepEqual(reached, actions);
    }
  }
});

test("when a menu shrinks, the page returns to a reachable choice", () => {
  assert.deepEqual(actionPage(["save", "edit"], 4, true), {
    page: 0, visible: ["save", "edit"], more: false, last: 0,
  });
});

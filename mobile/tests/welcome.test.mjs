import test from "node:test";
import assert from "node:assert/strict";
import { readGifts, planLabel, radioLabel } from "../src/mesh/welcome.mjs";

test("first launch differs from skipping or clearing all gifts", () => {
  assert.equal(readGifts(null), null);
  for (const notes of [["", "", ""], ["Welsh", "", "Inclusion"]])
    assert.deepEqual(readGifts(JSON.stringify(notes)), notes);
  for (const bad of ["{", "null", "[]", '[1,"",""]', JSON.stringify(["x".repeat(241), "", ""])])
    assert.throws(() => readGifts(bad));
});
test("plans keep an absolute local date across midnight and year boundaries", () => {
  const date = new Date(2026, 11, 31, 23, 45);
  assert.equal(planLabel("Tomorrow", date), "2027-01-01");
  assert.equal(planLabel("Now", date), "2026-12-31 · 23:45");
  assert.equal(planLabel("Later today", date), "2026-12-31 · After 23:45");
});
test("radio counts are separate and stale counts disappear when stopped", () => {
  const status = {active:true, bluetoothLinks:2, wifiPeers:1};
  assert.equal(radioLabel(status), "Sharing on · Bluetooth (2) · Wi-Fi (1)");
  assert.match(radioLabel({...status,active:false}), /Sharing off$/);
  assert.match(radioLabel({active:true,bluetoothLinks:0,wifiPeers:0}), /Looking nearby$/);
});

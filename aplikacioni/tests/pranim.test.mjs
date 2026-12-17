import assert from "node:assert/strict";
import test from "node:test";
import { vleresoPranimin } from "../src/lib/vlereso-pranimin.mjs";

const rasti = (ndryshime = {}) => ({
  udhetimiEkziston: true,
  shoferId: "dritoni",
  shoferiAktualId: "dritoni",
  statusiKerkeses: "ne_pritje",
  vende: 1,
  ...ndryshime,
});

test("pranimi i vlefshëm konsumon një vend", () => {
  const vendimi = vleresoPranimin(rasti());
  assert.deepEqual(vendimi, { rezultat: "vazhdo", ndryshimiVendeve: -1 });
  assert.equal(rasti().vende + vendimi.ndryshimiVendeve, 0);
});

test("kërkesa mbetet në pritje kur vendi i fundit është zënë", () => {
  const vendimi = vleresoPranimin(rasti({ vende: 0 }));
  assert.deepEqual(vendimi, { rezultat: "plot" });
  assert.equal(rasti({ vende: 0 }).statusiKerkeses, "ne_pritje");
});

test("shoferi i një udhëtimi tjetër nuk mund ta pranojë kërkesën", () => {
  const vendimi = vleresoPranimin(rasti({ shoferiAktualId: "beni" }));
  assert.deepEqual(vendimi, { rezultat: "ndaluar" });
});

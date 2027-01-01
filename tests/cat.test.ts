import test from "node:test";
import assert from "node:assert/strict";
import { choose, tapWindow, temperament } from "@/features/cat/engine";
import { initial } from "@/database/schema";
test("all hundred outcomes follow the weighted table", () => {
  const counts: Record<string, number> = {};
  for (let i = 1; i <= 100; i++) {
    const key = choose("Normal", i);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  assert.deepEqual(counts, {
    jump: 25,
    meow: 15,
    ignore: 15,
    roll: 10,
    run: 10,
    annoy: 10,
    sleep: 7,
    dance: 5,
    money: 2,
    legendary: 1,
  });
  assert.equal(choose("Sleepy", 12), "sleep");
  assert.equal(temperament(initial(), 23), "Sleepy");
  assert.equal(temperament(initial(), 14), "Normal");
});
test("rapid interaction escalates and expires", () => {
  const times = Array<number>(7).fill(300);
  assert.equal(tapWindow(times, 400, 1).action, "annoy");
  assert.equal(tapWindow(times, 500, 2).action, "away");
  assert.equal(tapWindow(times, 3000, 2).action, "play");
});

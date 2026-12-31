import assert from "node:assert/strict";
import test from "node:test";
import { gain, groups } from "@/features/sound/preferences";
import { initial, modes } from "@/database/schema";
test("mute overrides modes, groups and volume independently", () => {
  const p = initial().settings;
  for (const mode of modes)
    for (const event of Object.keys(groups) as (keyof typeof groups)[]) {
      assert.equal(gain({ ...p, mode, sound: false }, event), 0);
      assert.equal(gain({ ...p, mode, [groups[event]]: false }, event), 0);
      assert.equal(gain({ ...p, mode, volume: 0 }, event), 0);
    }
  assert.equal(gain({ ...p, mode: "Professional" }, "over"), 0);
  assert.ok(gain(p, "key") > 0);
});

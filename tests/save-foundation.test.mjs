import test from "node:test";
import assert from "node:assert/strict";
import { newRun, applyInjury } from "../src/core/expedition.mjs";
import { BACKUP_KEY, CURRENT_KEY, SAVE_KEY, saveGame, loadGame } from "../src/core/save.mjs";

function storage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
}

function endRun(run) {
  while (!run.gameOver) applyInjury(run, 100);
  return run;
}

test("terminal recovery cannot resurrect the community after primary corruption", () => {
  const db = storage();
  const run = newRun("campaign", "survival");
  assert.equal(saveGame(run, db), true);
  run.time = 20;
  assert.equal(saveGame(run, db), true);
  endRun(run);
  assert.equal(saveGame(run, db), true);
  assert.equal(JSON.parse(db.getItem(BACKUP_KEY)).gameOver, true);
  db.setItem(CURRENT_KEY, "{truncated");
  assert.equal(loadGame(db).gameOver, true);
  assert.ok(loadGame(db).community.survivors.every(s => !s.alive));
});

test("normal saves keep the previous valid snapshot", () => {
  const db = storage();
  const run = newRun("campaign", "story");
  saveGame(run, db);
  run.time = 42;
  saveGame(run, db);
  assert.equal(loadGame(db).time, 42);
  db.setItem(CURRENT_KEY, "broken");
  assert.equal(loadGame(db).time, 0);
});

test("terminal save removes stale legacy fallback", () => {
  const db = storage();
  const run = newRun("campaign", "nightmare");
  const legacy = structuredClone(run);
  legacy.version = 1;
  saveGame(legacy, db);
  assert.ok(db.getItem(SAVE_KEY));
  assert.equal(saveGame(endRun(run), db), true);
  assert.equal(db.getItem(SAVE_KEY), null);
  db.removeItem(CURRENT_KEY);
  assert.equal(loadGame(db).gameOver, true);
});

test("if writing the terminal backup fails, stale recovery is removed when possible", () => {
  const db = storage();
  const run = newRun("campaign", "survival");
  saveGame(run, db);
  run.time = 1;
  saveGame(run, db);
  const write = db.setItem;
  db.setItem = (key, value) => {
    if (key === BACKUP_KEY) throw new Error("quota");
    write(key, value);
  };
  assert.equal(saveGame(endRun(run), db), true);
  assert.equal(loadGame(db).gameOver, true);
  assert.equal(db.getItem(BACKUP_KEY), null);
});

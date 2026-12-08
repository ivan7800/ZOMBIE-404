import test from "node:test";
import assert from "node:assert/strict";
import { newCommunity, nextDay } from "../src/core/community.mjs";
import { newRun, prepareRun } from "../src/core/expedition.mjs";
import { resolveFieldEvent } from "../src/core/fieldEvents.mjs";

test("legacy save receives water without losing existing stocks or relationships", () => {
  const run = newRun("campaign", "story");
  const { resources, relationships } = run.community;
  delete resources.water;
  delete run.community.dryDays;
  const migrated = prepareRun(run).community;
  assert.equal(migrated.resources.water, 6);
  assert.equal(migrated.resources.food, resources.food);
  assert.deepEqual(migrated.relationships, relationships);
  assert.equal(migrated.dryDays, 0);
});

test("normal daily water use covers a three-person group for three days", () => {
  const community = newCommunity();
  for (let day = 0; day < 3; day++) {
    const result = nextDay(community);
    assert.equal(result.waterCost, 2);
    assert.equal(result.waterShortage, 0);
    assert.equal(result.dryDays, 0);
  }
  assert.equal(community.resources.water, 0);
});

test("water shortage is visible and damages health only after two dry days", () => {
  const community = newCommunity();
  community.resources.water = 0;
  community.resources.food = 6;
  const first = nextDay(community);
  assert.equal(first.shortage, 0);
  assert.equal(first.waterShortage, 2);
  assert.ok(community.logs.some(log => log.includes("falta agua")));
  const initialHealth = community.survivors.map(person => person.hp);
  nextDay(community);
  assert.deepEqual(community.survivors.map(person => person.hp), initialHealth.map(hp => hp - 5));
  assert.equal(community.dryDays, 2);
});

test("field collection packs potable water for deposit at Can Lluc", () => {
  const run = newRun("campaign", "story");
  const event = resolveFieldEvent(run, "cisterna", false);
  assert.equal(event.amount, 1);
  assert.equal(run.community.survivors[0].inventory.items.water, 1);
  assert.equal(run.community.resources.water, 6);
});

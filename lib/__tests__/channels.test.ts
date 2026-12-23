import assert from "node:assert/strict";
import { test } from "node:test";

import { buildChannelDefaults, normalizeHashtags } from "../channels";

test("normalizeHashtags handles array of strings", () => {
  const input = ["#tag1", "tag2", "  tag3  ", ""];
  const expected = ["tag1", "tag2", "tag3"];
  assert.deepEqual(normalizeHashtags(input), expected);
});

test("normalizeHashtags handles string with commas and newlines", () => {
  const input = "tag1, #tag2\ntag3,  ,tag4";
  const expected = ["tag1", "tag2", "tag3", "tag4"];
  assert.deepEqual(normalizeHashtags(input), expected);
});

test("normalizeHashtags returns empty array for invalid input", () => {
  assert.deepEqual(normalizeHashtags(null), []);
  assert.deepEqual(normalizeHashtags(123), []);
  assert.deepEqual(normalizeHashtags({}), []);
});

test("buildChannelDefaults builds correct defaults", () => {
  const profile = {
    id: "123",
    name: "Test",
    userId: "u1",
    provider: "p1",
    providerChannelId: "pc1",
    defaultLanguage: "en",
    defaultTone: "happy",
    defaultHashtags: ["tag1", "tag2"],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const defaults = buildChannelDefaults(profile as any);

  assert.equal(defaults.language, "en");
  assert.equal(defaults.tone, "happy");
  assert.deepEqual(defaults.hashtags, ["tag1", "tag2"]);
});

test("buildChannelDefaults handles missing optional fields", () => {
  const profile = {
    id: "123",
    name: "Test",
    defaultLanguage: null,
    defaultTone: null,
    defaultHashtags: [],
  };

  const defaults = buildChannelDefaults(profile as any);

  assert.equal(defaults.language, undefined);
  assert.equal(defaults.tone, undefined);
  assert.equal(defaults.hashtags, undefined);
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildAquarium, MAX_TEXT_LENGTH, TANK_CAPACITY } from "../src/aquarium.js";
import { formatMessage, getMessages, MESSAGES } from "../src/messages.js";

test("groups case and Unicode width variants, retaining the first spelling", () => {
  const result = buildAquarium("Ｍｏｏｎ moon, MOON! Don't don’t. Cafe\u0301 Café");
  assert.deepEqual(
    result.fish.map(({ label, count }) => [label, count]),
    [["Ｍｏｏｎ", 3], ["Don't", 2], ["Cafe\u0301", 2]],
  );
  assert.equal(result.total, 7);
  assert.equal(result.distinct, 3);
});

test("segments East Asian and Cyrillic words", () => {
  const result = buildAquarium("珊瑚、珊瑚。潮、潮。海洋 海洋 ТЕЧЕНИЕ течение");
  const counts = Object.fromEntries(result.fish.map(({ key, count }) => [key, count]));
  assert.deepEqual(counts, { 珊瑚: 2, 潮: 2, 海洋: 2, течение: 2 });
});

test("falls back to Unicode words on older WebViews", t => {
  t.mock.method(Intl, "Segmenter", undefined);
  const result = buildAquarium("Русский русский Café café");
  assert.deepEqual(result.fish.map(item => item.count), [2, 2]);
});

test("punctuation, numbers and emoji alone leave the tank empty", () => {
  assert.deepEqual(buildAquarium("!? 2026 💧 №"), {
    fish: [], total: 0, distinct: 0, truncated: false,
  });
});

test("fills up to twelve distinct slots while keeping the complete counted totals", () => {
  const text = "first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth second";
  const first = buildAquarium(text);
  assert.deepEqual(first, buildAquarium(text));
  assert.equal(first.fish.length, TANK_CAPACITY);
  assert.equal(first.distinct, 13);
  assert.equal(first.total, 14);
  assert.equal(new Set(first.fish.map(item => item.slot)).size, TANK_CAPACITY);
  assert.deepEqual(first.fish.slice(0, 2).map(item => [item.label, item.size]), [
    ["second", 4], ["first", 0],
  ]);
  assert.equal(first.fish.some(item => item.label === "thirteenth"), false);
});

test("bounds work at the character limit and counts an emoji as one character", () => {
  const beforeLimit = "coral ".repeat((MAX_TEXT_LENGTH / 6) - 1) + "     ";
  assert.equal(beforeLimit.length, MAX_TEXT_LENGTH - 1);
  const atLimit = buildAquarium(beforeLimit + "🐟");
  const overLimit = buildAquarium(beforeLimit + "🐟 moon");
  assert.equal(atLimit.truncated, false);
  assert.equal(overLimit.truncated, true);
  assert.deepEqual(atLimit.fish, overLimit.fish);
});

test("every locale has the same keys, placeholders and an inspectable demo", () => {
  const placeholders = value => [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
  const keys = Object.keys(MESSAGES.en).sort();
  assert.deepEqual(Object.keys(MESSAGES).sort(), ["de", "en", "ja", "ru", "zh"]);
  for (const messages of Object.values(MESSAGES)) {
    assert.deepEqual(Object.keys(messages).sort(), keys);
    for (const key of keys) {
      assert.deepEqual(placeholders(messages[key]), placeholders(MESSAGES.en[key]), key);
    }
    assert.ok(buildAquarium(messages.sampleText).fish.length >= 10);
  }
  assert.equal(getMessages("zh-TW"), MESSAGES.zh);
  assert.equal(getMessages("fr"), MESSAGES.en);
  assert.equal(formatMessage(MESSAGES.ja.inspect, { word: "珊瑚", count: "2" }), "珊瑚（2回）");
});

test("uses the same version and mobile baseline in the release metadata", () => {
  const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
  const manifest = read("../manifest.json");
  assert.equal(manifest.id, "ink-aquarium");
  assert.equal(manifest.version, read("../package.json").version);
  assert.equal(read("../versions.json")[manifest.version], manifest.minAppVersion);
  assert.equal(manifest.isDesktopOnly, false);
  assert.ok(manifest.description.length <= 250 && manifest.description.endsWith("."));
});

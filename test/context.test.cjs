const test = require("node:test");
const assert = require("node:assert/strict");
const { analyzeWriting, getWordGoal, configureAnalysis } = require("../src/analysis");
const { groupDays, summarizeDays } = require("../src/history");
test("scope language cues without changing topic references or word totals", () => {
  const stats = analyzeWriting("What kind of day? I do not love this. I don’t care. I feel sad.");
  assert.equal(stats.feelings.love, 0);
  assert.equal(stats.feelings.sadness, 1);
  assert.deepEqual(stats.evidence.sadness, [["sad", 1]]);
  assert.equal(stats.topics.intimacy, 1);
  assert.equal(stats.words, 15);
  assert.equal(analyzeWriting("I never loved that, but I love you. %% sad").feelings.love, 1);
  assert.equal(analyzeWriting("I am not happy. <!-- sad").positive, 0);
  assert.equal(analyzeWriting("I love you and I miss you.").feelings.love, 1);
});
test("dated goals preserve streaks across a change", () => {
  configureAnalysis(900, {}, {}, {"0000-01-01": 300, "2026-02-01": 900});
  assert.equal(getWordGoal("2026-01-31"), 300);
  assert.equal(getWordGoal(), 900);
  const days = groupDays(["2026-01-31", "2026-02-01"].map((date, i) => ({date, words: i ? 900 : 300, path: date, ...require("../src/history").recordStats({words: i ? 900 : 300})})));
  assert.equal(summarizeDays(days, "2026-02-01").current, 2);
  configureAnalysis(750);
});

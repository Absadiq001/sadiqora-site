import {test} from "node:test";
import assert from "node:assert/strict";
import {questions} from "../cbt/questions.js";
import {bank, exams, subjects, startTest, visit, expired, finishTest, score, retrySettings, breakdown, validTest} from "../cbt/engine.js";

const config = {exam: "WAEC", subject: "English", minutes: 5, count: 5};

test("every paper has enough distinct questions and complete worked answers", () => {
  assert.equal(bank.size, questions.length);
  assert.equal(new Set(questions.map(q => q.prompt)).size, bank.size);
  for (const q of questions) {
    assert.ok(exams.includes(q.exam) && subjects.includes(q.subject), q.id);
    assert.equal(new Set(q.choices).size, 4, q.id);
    assert.ok(q.choices.includes(q.answer));
    for (const field of [q.topic, q.prompt, q.explanation, ...q.choices]) assert.ok(field?.trim(), q.id);
  }
  for (const exam of exams) for (const subject of subjects) {
    const test = startTest({exam, subject, count: 10, minutes: 10});
    assert.ok(validTest(test));
    assert.equal(new Set(test.items.map(i => i.id)).size, 10);
    for (const item of test.items) {
      const q = bank.get(item.id);
      const displayIndex = item.order.findIndex(i => q.choices[i] === q.answer);
      item.choice = item.order[displayIndex];
    }
    assert.equal(score(test).percent, 100);
  }
});

test("marking includes unanswered questions and retries only missed items", () => {
  const attempt = startTest(config);
  attempt.items[0].choice = 0;
  attempt.items[1].choice = 2;
  attempt.items[2].choice = 0;
  finishTest(attempt);
  assert.deepEqual(score(attempt), {correct: 2, incorrect: 1, skipped: 2, total: 5, percent: 40});
  const retry = startTest(retrySettings(attempt));
  assert.deepEqual(new Set(retry.items.map(i => i.id)), new Set([1, 3, 4].map(n => attempt.items[n].id)));
  assert.equal(retry.minutes, 3);
  assert.equal(score(retry).skipped, 3);
  const rows = breakdown([attempt, retry]);
  assert.equal(rows.reduce((sum, t) => sum + t.total, 0), 8);
  assert.equal(rows.reduce((sum, t) => sum + t.correct, 0), 2);
});

test("a refresh preserves choices, flags and deadline, even after long inactivity", () => {
  const first = startTest(config, 1000);
  first.items[0].choice = 3;
  first.items[0].flagged = true;
  visit(first, 1, 12000);
  const copy = JSON.parse(JSON.stringify(first));
  assert.ok(validTest(copy));
  assert.deepEqual(first, copy);
  assert.equal(expired(copy, 300999), false);
  assert.equal(expired(copy, 301000), true);
  finishTest(copy, 750000);
  finishTest(copy, 800000);
  assert.equal(copy.finished, 301000);
  assert.equal(copy.timedOut, true);
  assert.equal(copy.items[0].spent, 11000);
  assert.equal(copy.items[1].spent, 289000);
  assert.equal(copy.items.reduce((sum, i) => sum + i.spent, 0), 300000);
});

test("untimed sessions submit manually, invalid saved records are rejected", () => {
  const attempt = startTest({...config, minutes: 0}, 1000);
  assert.equal(expired(attempt, 5000000), false);
  assert.equal(finishTest(attempt, 11000).timedOut, false);
  assert.equal(retrySettings(attempt).minutes, 0);
  assert.equal(validTest({...attempt, items: [null]}), false);
  attempt.items[0].id = "missing";
  assert.equal(validTest(attempt), false);
  assert.throws(() => startTest({...config, count: 99}));
});

test("reject duplicate IDs, invalid option order and damaged timestamps on restore", () => {
  const saved = finishTest(startTest(config));
  assert.ok(validTest(saved));
  assert.equal(validTest({...saved, finished: "invalid"}), false);
  const duplicate = structuredClone(saved);
  duplicate.items[0].id = duplicate.items[1].id;
  assert.equal(validTest(duplicate), false);
  saved.items[0].order = [1, 2, 3, 3];
  assert.equal(validTest(saved), false);
});

test("review keeps the shuffled answer letters and supports separate flagged and missed views", async () => {
  const {answers} = await import("../cbt/views.js");
  const attempt = startTest(config);
  const item = attempt.items[0];
  item.flagged = true;
  item.order = [3, 2, 0, 1];
  item.choice = 1;
  const q = bank.get(item.id);
  const marked = answers(attempt, "flagged");
  assert.ok(marked.includes("D. " + q.choices[1]));
  assert.ok(marked.includes("C. " + q.answer));
  assert.ok(marked.includes(q.explanation));
  item.choice = 0;
  assert.equal((answers(attempt, "missed").match(/<article/g) ?? []).length, 4);
  assert.equal((answers(attempt, "flagged").match(/<article/g) ?? []).length, 1);
});

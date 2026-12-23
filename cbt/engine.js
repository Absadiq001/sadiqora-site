import {questions} from "./questions.js";

export const exams = ["WAEC", "NECO", "JAMB"];
export const subjects = ["Mathematics", "English", "Biology", "Chemistry", "Physics", "Economics"];
export const bank = new Map(questions.map(question => [question.id, question]));
export const historyLimit = 50;
export const testLengths = [5, 10];
export const timeLimits = [3, 5, 10, 15, 20, 0];

function shuffle(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function startTest({exam, subject, count, minutes, ids}, now = Date.now()) {
  const pool = questions.filter(q => q.exam === exam && q.subject === subject && (!ids || ids.includes(q.id)));
  if (!Number.isInteger(count) || count < 1 || count > pool.length || !Number.isInteger(minutes) || minutes < 0) {
    throw new Error("Invalid test configuration");
  }
  return {
    exam, subject, minutes, started: now, viewed: now, index: 0, retry: Boolean(ids),
    deadline: minutes ? now + minutes * 60000 : null,
    items: shuffle(pool).slice(0, count).map(q => ({
      id: q.id, order: shuffle([0, 1, 2, 3]), choice: null, flagged: false, spent: 0
    }))
  };
}

// Use the original wall-clock deadline even after a refresh or a suspended tab.
export function expired(test, now = Date.now()) {
  return test.deadline !== null && now >= test.deadline;
}

export function visit(test, index, now = Date.now()) {
  const until = Math.min(now, test.deadline ?? now);
  test.items[test.index].spent += Math.max(0, until - test.viewed);
  test.viewed = Math.max(test.viewed, until);
  test.index = index;
}

export function outcome(item) {
  if (item.choice === null) return "Skipped";
  const q = bank.get(item.id);
  return q.choices[item.choice] === q.answer ? "Correct" : "Incorrect";
}

export function score(test) {
  const correct = test.items.filter(i => outcome(i) === "Correct").length;
  const skipped = test.items.filter(i => i.choice === null).length;
  const total = test.items.length;
  return {correct, skipped, total, incorrect: total - correct - skipped, percent: Math.round(100 * correct / total)};
}

export function finishTest(test, now = Date.now()) {
  if (test.finished !== undefined) return test;
  visit(test, test.index, now);
  test.timedOut = expired(test, now);
  test.finished = test.timedOut ? test.deadline : Math.max(test.started, now);
  return test;
}

export function retrySettings(test) {
  const ids = test.items.filter(item => outcome(item) !== "Correct").map(item => item.id);
  return {
    exam: test.exam, subject: test.subject, ids, count: ids.length,
    minutes: Math.ceil(test.minutes * ids.length / test.items.length)
  };
}

export function breakdown(tests) {
  const topics = new Map();
  for (const test of tests) {
    for (const item of test.items) {
      const topic = bank.get(item.id).topic;
      const name = test.subject + " · " + topic;
      if (!topics.has(name)) topics.set(name, {name, correct: 0, total: 0});
      const row = topics.get(name);
      row.total++;
      if (outcome(item) === "Correct") row.correct++;
    }
  }
  return [...topics.values()].sort((a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total);
}

export function validTest(test) {
  if (!test || !exams.includes(test.exam) || !subjects.includes(test.subject)) return false;
  const stamp = value => Number.isSafeInteger(value) && value >= 0 && value < 8640000000000000;
  if (!stamp(test.started) || !stamp(test.viewed) || typeof test.retry !== "boolean" ||
      (test.finished !== undefined && (!stamp(test.finished) || test.finished < test.started ||
        typeof test.timedOut !== "boolean")) ||
      !Number.isInteger(test.minutes) || test.minutes < 0 || test.minutes > 20 ||
      test.deadline !== (test.minutes ? test.started + test.minutes * 60000 : null)) return false;
  if (!Array.isArray(test.items) || !test.items.length || test.items.length > 10 ||
      !Number.isInteger(test.index) || test.index < 0 || test.index >= test.items.length) return false;
  if (!test.retry && (!testLengths.includes(test.items.length) || !timeLimits.includes(test.minutes))) return false;
  if (new Set(test.items.map(i => i?.id)).size !== test.items.length) return false;
  return test.items.every(item => {
    const q = bank.get(item?.id);
    return q && q.exam === test.exam && q.subject === test.subject &&
      Array.isArray(item.order) && item.order.slice().sort().join() === "0,1,2,3" &&
      item.order.every(Number.isInteger) && (item.choice === null || item.order.includes(item.choice)) &&
      typeof item.flagged === "boolean" && Number.isFinite(item.spent) && item.spent >= 0;
  });
}

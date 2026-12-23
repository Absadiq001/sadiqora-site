import {bank, exams, subjects, historyLimit, testLengths, timeLimits, outcome, score, breakdown} from "./engine.js";
import {icon} from "./icons.js";

const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const letter = i => "ABCD"[i];
const date = timestamp => new Date(timestamp).toLocaleString("en-GB", {dateStyle: "medium", timeStyle: "short"});
export const duration = m => m ? `${m} min` : "Untimed";
export function clock(seconds) {
  const pad = n => String(n).padStart(2, "0");
  return pad(Math.floor(seconds / 60)) + ":" + pad(seconds % 60);
}

function select(label, name, value, options, format = String) {
  return `<label class="pick">${label}<span><select name="${name}">
    ${options.map(o => `<option value="${o}" ${o === value ? "selected" : ""}>${format(o)}</option>`).join("")}
    </select>${icon("down")}</span></label>`;
}

function tiles(title, name, values, current) {
  return `<fieldset><legend>${title}</legend><div class="tiles ${name}">
    ${values.map((v, n) => `<label><input type="radio" class="sr-only" name="${name}" value="${v}" ${current === v ? "checked" : ""}>
      <span class="tile">${name === "exam"
        ? `<span>${v}<small>${["WASSCE", "SSCE", "UTME"][n]}</small></span><i>${icon("check")}</i>`
        : `<span class="glyph">${icon(v)}</span>${v}`}
      </span></label>`).join("")}
    </div></fieldset>`;
}

export function summary({exam, subject, minutes, count}) {
  const rows = [["paper", "Exam", exam], [subject, "Subject", subject], ["list", "Questions", count], ["clock", "Time limit", duration(minutes)]];
  return `<dl>${rows.map(([i,k,v]) => `<div><dt>${icon(i)} ${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
    <p class="hint">${minutes ? "Your test submits when time runs out." : "Take your time and submit when you’re ready."}</p>`;
}

export function setup(config) {
  return `<div class="wrap columns">
    <div class="settings">
      ${tiles("Choose an exam", "exam", exams, config.exam)}
      ${tiles("Choose a subject", "subject", subjects, config.subject)}
      <div class="pair">
        ${select("Questions", "count", config.count, testLengths, n => n + " questions")}
        ${select("Time limit", "minutes", config.minutes, timeLimits, n => n ? n + " minutes" : "Untimed")}
      </div>
    </div>
    <div>
      <section class="card summary">
        <h2>${icon("paper")} Test summary</h2>
        <div id="summary" aria-live="polite">${summary(config)}</div>
        <button class="sq-gold wide" data-action="start">Start test ${icon("next")}</button>
      </section>
      <p class="hint fineprint">These are original Sadiqora practice questions. Scores are unofficial.</p>
    </div>
  </div>`;
}

export function palette(test) {
  const {items, index} = test;
  const answered = items.filter(item => item.choice !== null).length;
  const flags = items.filter(item => item.flagged).length;
  return `<div class="counter">${answered} of ${items.length} answered</div>
    <div class="track"><span style="width:${answered * 100 / items.length}%"></span></div>
    <div class="numbers">${items.map(({choice, flagged}, n) => `
      <button class="${choice !== null ? "answered" : ""} ${flagged ? "flagged" : ""}" data-action="jump" data-n="${n}"
        ${n === index ? 'aria-current="step"' : ""}
        aria-label="Question ${n+1}, ${choice !== null ? "answered" : "unanswered"}${flagged ? ", flagged" : ""}">${n+1}</button>`).join("")}
    </div>
    <p class="hint">${items.length - answered} unanswered &nbsp;·&nbsp; ${flags} flagged</p>`;
}

export function question(test) {
  const {items, index, subject, exam} = test;
  const item = items[index];
  const q = bank.get(item.id);
  const last = index === items.length - 1;
  return `<div class="dark testbar">
    <div class="wrap row">
      <h1>${exam} <span class="accent">${subject}</span></h1>
      <div class="time">${icon("clock")}<span id="timer" role="timer" aria-label="Time remaining">${test.minutes ? "" : "Untimed"}</span></div>
    </div>
  </div>
  <div class="wrap columns session">
    <section class="card question">
      <div class="row">
        <h2 id="number" tabindex="-1">Question ${index+1} of ${items.length}</h2>
        <button class="minor" data-action="flag" aria-pressed="${item.flagged}">${icon("flag")} Flag</button>
      </div>
      <fieldset><legend>${esc(q.prompt)}</legend>
        ${item.order.map((v, n) => `<label><input class="sr-only" name="choice" type="radio" value="${v}" ${item.choice === v ? "checked" : ""}>
          <span class="option"><b>${letter(n)}</b>${esc(q.choices[v])}</span></label>`).join("")}
      </fieldset>
      <button class="link" data-action="clear" ${item.choice === null ? "disabled" : ""}>Clear answer</button>
      <div class="row">
        <button class="minor" data-action="previous" ${index === 0 ? "disabled" : ""}>${icon("back")} Previous</button>
        <button class="sq-gold" data-action="${last ? "finish" : "next"}">${last ? "Submit test" : "Next " + icon("next")}</button>
      </div>
    </section>
    <section class="card map">
      <h2>Questions</h2>
      <div id="palette">${palette(test)}</div>
      <button class="solid wide" data-action="finish">Submit test ${icon("check")}</button>
      <p class="hint">${test.minutes ? "The timer keeps running if you leave. Your answers will be marked when time runs out." : "You can submit at any time."}</p>
    </section>
  </div>`;
}

function answer(item, n) {
  const q = bank.get(item.id);
  const status = outcome(item);
  const choice = v => `${letter(item.order.indexOf(v))}. ${esc(q.choices[v])}`;
  return `<article class="card review">
      <div class="row"><span class="tag ${status}">${icon({Skipped:"dash", Correct:"check", Incorrect:"cross"}[status])} ${status}</span>
        <span class="hint">${item.flagged ? "Flagged · " : ""}${esc(q.topic)} · ${clock(Math.round(item.spent / 1000))}</span></div>
      <h3>${n + 1}. ${esc(q.prompt)}</h3>
      <p><strong>Your answer</strong> &nbsp;${item.choice !== null ? choice(item.choice) : "No answer"}</p>
      ${status !== "Correct" ? `<p class="right"><strong>Correct answer</strong> &nbsp;${choice(q.choices.indexOf(q.answer))}</p>` : ""}
      <p class="reason"><strong>Explanation</strong> &nbsp;${esc(q.explanation)}</p>
    </article>`;
}

export function answers(test, filter) {
  return test.items.map((item, n) => {
    if (filter === "missed" && outcome(item) === "Correct") return "";
    if (filter === "flagged" && !item.flagged) return "";
    return answer(item, n);
  }).join("");
}

export function result(test) {
  const {correct, skipped, total, incorrect, percent} = score(test);
  const flagged = test.items.filter(item => item.flagged).length;
  const missed = total - correct;
  const weakest = breakdown([test])[0].name.split(" · ")[1];
  return `<div class="wrap report">
    <div class="row"><h1>${test.timedOut ? "Time’s up" : "Test results"}</h1>
      <button class="link" data-action="progress">${icon("results")} My progress</button></div>
    <section class="card results">
      <div class="ring" style="--score:${percent}%"><strong>${percent}%</strong><span>${correct} of ${total}</span></div>
      <div class="detail">
        <h2>${test.exam} · ${test.subject}${test.retry ? " retry" : ""}</h2>
        <p class="hint">${test.timedOut ? "Submitted automatically" : "Submitted"} · ${date(test.finished)} · ${clock(Math.round((test.finished - test.started) / 1000))} elapsed</p>
        <div class="stats"><div>${correct} correct</div><div>${incorrect} incorrect</div><div>${skipped} skipped</div></div>
        <p>${missed ? `Review <strong>${esc(weakest)}</strong> first. Each missed or skipped question counts as zero.` : "Full marks! Try another subject or a shorter time limit."}</p>
        <p class="hint">This is a practice score.</p>
      </div>
      <div class="again">
        ${missed ? `<button class="sq-gold" data-action="retry">${icon("retry")} Retry missed (${missed})</button>` : ""}
        <button class="${missed ? "minor" : "sq-gold"}" data-action="setup">New test ${icon("next")}</button>
      </div>
    </section>
    <div class="row filters"><h2>Answer review</h2>
      <div role="group" aria-label="Answers to show">
        <button class="minor" data-action="filter" data-filter="all" aria-pressed="true">All (${total})</button>
        ${missed ? `<button class="minor" data-action="filter" data-filter="missed" aria-pressed="false">Missed (${missed})</button>` : ""}
        ${flagged ? `<button class="minor" data-action="filter" data-filter="flagged" aria-pressed="false">Flagged (${flagged})</button>` : ""}
      </div>
    </div>
    <div id="answers">${answers(test, "all")}</div>
    <button class="link" data-action="top">Back to score ↑</button>
  </div>`;
}

function trend(tests) {
  const recent = tests.slice(0, 8).reverse();
  return `<section class="card trend"><h3>Recent scores</h3>
    <p class="hint">${recent.length === 1 ? "Your latest test" : `Last ${recent.length} tests, oldest to newest`}</p>
    <div class="bars">
      ${recent.map((t,i) => {
        const {percent} = score(t);
        return `<div title="${t.exam} ${t.subject} · ${date(t.finished)}">
          <b>${percent}%</b><span style="height:${percent}%"></span><small>${i+1}</small>
        </div>`;
      }).join("")}
    </div></section>`;
}

function topics(tests) {
  const rows = breakdown(tests);
  const row = ({name, correct, total}) => `<div class="topic"><div class="row"><span>${esc(name)}</span><strong>${correct}/${total}</strong></div>
    <div class="track"><span style="width:${correct * 100 / total}%"></span></div></div>`;
  return `<section class="card topics"><h3>Accuracy by topic</h3>
    <p class="hint">Lowest scores first, including skipped questions</p>
    ${rows.slice(0, 3).map(row).join("")}
    ${rows.length > 3 ? `<details><summary>View ${rows.length - 3} more</summary>${rows.slice(3).map(row).join("")}</details>` : ""}
  </section>`;
}

export function records(history, filters) {
  const tests = history.filter(t => (!filters.exam || filters.exam === t.exam) && (!filters.subject || filters.subject === t.subject));
  if (!tests.length) return `<p class="card">No tests match these filters. Try a different exam or subject.</p>`;
  const scores = tests.map(score);
  const correct = scores.reduce((n, s) => n + s.correct, 0);
  const total = scores.reduce((n, s) => n + s.total, 0);
  return `<div class="metrics card">
      <div><b>${tests.length}</b>Tests taken</div>
      <div><b>${Math.round(correct * 100 / total)}%</b>Accuracy</div>
      <div><b>${Math.max(...scores.map(s => s.percent))}%</b>Best score</div>
    </div>
    <div class="charts">${trend(tests)}${topics(tests)}</div>
    <section class="card history"><h3>Test history</h3>
      ${tests.map((t, i) => `<div class="entry">
        <div><strong>${t.exam} · ${t.subject}${t.retry ? " retry" : ""}</strong>
          <p class="hint">${date(t.finished)} · ${duration(t.minutes)}${t.timedOut ? " · Time expired" : ""}</p></div>
        <div>${scores[i].correct}/${scores[i].total} &nbsp;<strong>${scores[i].percent}%</strong></div>
        <button data-action="review" data-n="${history.indexOf(t)}" class="link" aria-label="Review ${t.exam} ${t.subject}, ${date(t.finished)}">Review ${icon("next")}</button>
      </div>`).join("")}
    </section>`;
}

export function progress(history, filters, stored) {
  return `<div class="wrap progress">
    <div class="row"><h2>My progress</h2>
      ${history.length ? '<button class="link" data-action="erase">Clear history</button>' : ""}
    </div>
    ${stored ? `<p class="hint privacy">${icon("lock")} The last ${historyLimit} tests, including retries, are saved only in this browser.</p>` : ""}
    ${history.length ? `<div class="pair">
      ${select("Exam", "exam", filters.exam, ["", ...exams], o => o || "All exams")}
      ${select("Subject", "subject", filters.subject, ["", ...subjects], o => o || "All subjects")}
    </div>
    <div id="records">${records(history, filters)}</div>` : `<section class="card empty">
      ${icon("results")}<h3>Take your first test</h3>
      <p>Your scores, topic accuracy and answer reviews will appear here.</p>
      <button class="sq-gold" data-action="setup">Choose a test ${icon("next")}</button>
    </section>`}
  </div>`;
}

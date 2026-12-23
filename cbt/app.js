import {startTest, visit, finishTest, expired, validTest, historyLimit, retrySettings} from "./engine.js";
import * as ui from "./views.js";

const $ = selector => document.querySelector(selector);
const key = "sadiqora-cbt-v1";
const view = $("#view");
const dialog = $("#confirm");
const settings = {exam: "WAEC", subject: "Mathematics", count: 10, minutes: 10};
const filters = {exam: "", subject: ""};
let active = null;
let history = [];
let stored = true;
let snapshot = null;
let report;
let screen;
let ticking;

function storageWarning() {
  stored = false;
  $("#notice").hidden = false;
  $("#notice").textContent = "Browser storage is unavailable. You can still practise, but new answers and results will be lost if you leave or reload.";
}

function save() {
  if (!stored) return;
  try {
    snapshot = JSON.stringify({active, history});
    localStorage.setItem(key, snapshot);
  } catch {
    storageWarning();
  }
}

function restore() {
  if (!stored) return false;
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch {
    storageWarning();
    return false;
  }
  if (raw === snapshot) return false;
  snapshot = raw;
  let state;
  try {
    state = JSON.parse(raw) || {};
  } catch {
    state = {};
  }
  active = validTest(state.active) && state.active.finished === undefined ? state.active : null;
  history = Array.isArray(state.history)
    ? state.history.filter(t => validTest(t) && t.finished !== undefined).slice(0, historyLimit) : [];
  const last = [active, ...history].find(test => test && !test.retry);
  if (last) {
    const {exam, subject, minutes, items} = last;
    Object.assign(settings, {exam, subject, minutes, count: items.length});
  }
  return true;
}

function render(page, content, focus = true) {
  clearInterval(ticking);
  if (dialog.open) dialog.close();
  screen = page;
  $("#intro").hidden = page === "test" || page === "result";
  document.querySelectorAll(".switches button").forEach(button => {
    if (button.dataset.action === page) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  $("#alerts").textContent = "";
  view.innerHTML = content;
  if (focus) {
    window.scrollTo(0, 0);
    ($("#number") || view).focus({preventScroll: true});
  }
}

function showSetup(focus) {
  render("setup", ui.setup(settings), focus);
}

function showProgress() {
  render("progress", ui.progress(history, filters, stored));
}

function showResult(test) {
  report = test;
  render("result", ui.result(test));
}

function submit() {
  if (!active) return;
  const completed = finishTest(active);
  active = null;
  history.unshift(completed);
  history.length = Math.min(history.length, historyLimit);
  filters.exam = filters.subject = "";
  save();
  showResult(completed);
}

function tick() {
  if (!active?.deadline) return;
  const left = Math.ceil((active.deadline - Date.now()) / 1000);
  if (left <= 0) {
    // Another tab may have answered or submitted while this one was suspended.
    if (!sync()) submit();
    return;
  }
  const timer = $("#timer");
  if (timer.textContent !== ui.clock(left)) timer.textContent = ui.clock(left);
  if (left <= 60 && !timer.parentElement.classList.contains("warning")) {
    timer.parentElement.classList.add("warning");
    $("#alerts").textContent = "One minute or less remaining.";
  }
}

function showQuestion() {
  if (expired(active)) return submit();
  render("test", ui.question(active));
  if (active.deadline) {
    ticking = setInterval(tick, 250);
    tick();
  }
}

function sync() {
  const prior = active;
  if (!restore()) return false;
  if (active) showQuestion();
  else if (prior && history[0]?.started === prior.started) showResult(history[0]);
  else if (screen === "progress") showProgress();
  else showSetup();
  return true;
}

function begin(config) {
  active = startTest(config);
  save();
  showQuestion();
}

function go(index) {
  visit(active, index);
  save();
  showQuestion();
}

function updateItem(changes) {
  const item = active.items[active.index];
  Object.assign(item, changes);
  save();
  $("#palette").innerHTML = ui.palette(active);
  $('[data-action="flag"]').setAttribute("aria-pressed", item.flagged);
  $('[data-action="clear"]').disabled = item.choice === null;
}

function ask(title, body, button, action) {
  dialog.innerHTML = `<h2 id="confirm-title">${title}</h2><p>${body}</p>
    <div class="row"><button class="minor" data-action="cancel" autofocus>Cancel</button>
      <button class="sq-gold" data-action="${action}">${button}</button></div>`;
  dialog.showModal();
}

function confirmSubmission() {
  const skipped = active.items.filter(i => i.choice === null).length;
  const flags = active.items.filter(i => i.flagged).length;
  ask("Submit your test?", `${skipped} unanswered · ${flags} flagged. Unanswered questions receive no marks. You won’t be able to edit your answers after submission.`,
    "Submit now", "submit");
}

function confirmRetry() {
  const {count, minutes} = retrySettings(report);
  ask("Retry missed questions?", `${count} question${count === 1 ? "" : "s"} · ${ui.duration(minutes)}. This will count as a new attempt.`, "Start retry", "begin-retry");
}

function checkState() {
  if (sync()) return false;
  if (active && expired(active)) {
    submit();
    return false;
  }
  return true;
}

$("#main").addEventListener("change", event => {
  if (!checkState()) return;
  const {name, value} = event.target;
  if (screen === "test" && name === "choice") {
    updateItem({choice: Number(value)});
  } else if (screen === "setup") {
    settings[name] = name === "minutes" || name === "count" ? Number(value) : value;
    $("#summary").innerHTML = ui.summary(settings);
  } else if (screen === "progress") {
    filters[name] = value;
    $("#records").innerHTML = ui.records(history, filters);
  }
});

$("#main").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button || !checkState()) return;
  const {action, n, filter} = button.dataset;
  switch (action) {
    case "setup": showSetup(); break;
    case "progress": showProgress(); break;
    case "start": begin(settings); break;
    case "flag": updateItem({flagged: !active.items[active.index].flagged}); break;
    case "clear":
      $('input[name="choice"]:checked').checked = false;
      updateItem({choice: null});
      $('input[name="choice"]').focus();
      break;
    case "previous": go(active.index - 1); break;
    case "next": go(active.index + 1); break;
    case "jump": go(Number(n)); break;
    case "finish": confirmSubmission(); break;
    case "submit": submit(); break;
    case "cancel": dialog.close(); break;
    case "retry": confirmRetry(); break;
    case "begin-retry": begin(retrySettings(report)); break;
    case "filter":
      document.querySelectorAll("[data-filter]").forEach(b => b.setAttribute("aria-pressed", b === button));
      $("#answers").innerHTML = ui.answers(report, filter);
      break;
    case "top":
      window.scrollTo(0, 0);
      view.focus({preventScroll: true});
      break;
    case "review": showResult(history[Number(n)]); break;
    case "erase":
      ask("Clear all test history?", "This permanently removes all saved scores, reviews and topic results in this browser, including tests outside the current filters.", "Clear all", "delete");
      break;
    case "delete":
      history = [];
      report = null;
      filters.exam = filters.subject = "";
      save();
      showProgress();
      break;
  }
});

window.addEventListener("storage", sync);
window.addEventListener("pageshow", checkState);
document.addEventListener("visibilitychange", checkState);
restore();
if (active) showQuestion();
else showSetup(false);

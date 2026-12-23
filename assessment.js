(() => {
  const form = document.querySelector("#check");
  const skill = form.querySelector("#skill");
  const result = form.querySelector("#suggestion");
  const start = {
    new: "Start with a small example you can finish in one sitting.",
    support: "Repeat the tricky step without help and mark where you get stuck.",
    solo: "Try the exercise in a different setting and explain your choices to a colleague."
  };
  const review = {
    none: "Write down what a good result looks like before you begin. Compare your work with that note afterwards.",
    self: "Ask someone else to point out one thing that could be clearer. Revise it and check again.",
    peer: "Pick one change from your last review. Try it this week and show your reviewer what changed."
  };
  for (const item of document.querySelectorAll(".skills details")) {
    skill.add(new Option(item.querySelector("summary").textContent, item.id));
  }
  form.hidden = false;
  form.addEventListener("submit", event => {
    event.preventDefault();
    const item = document.getElementById(skill.value);
    const [exercise, advice] = result.querySelectorAll("p");
    result.querySelector("h3").textContent = item.querySelector("summary").textContent;
    exercise.textContent = item.querySelector("span").textContent;
    advice.textContent = start[form.querySelector("#experience").value] + " " +
      review[form.querySelector("#feedback").value];
    const link = result.querySelector("a");
    link.href = "#" + item.id;
    link.onclick = () => { item.open = true; };
    result.hidden = false;
    result.focus();
  });
  form.addEventListener("input", () => { result.hidden = true; });
  form.addEventListener("reset", () => { result.hidden = true; skill.focus(); });
})();

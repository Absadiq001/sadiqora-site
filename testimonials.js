(async () => {
  const section = document.getElementById("testimonials");
  try {
    const response = await fetch("/testimonials.json");
    if (!response.ok) return;
    for (const entry of await response.json()) {
      if (!entry.quote?.trim() || !entry.name?.trim()) continue;
      const figure = document.createElement("figure");
      figure.className = "card stack";
      const quote = document.createElement("blockquote");
      const author = document.createElement("figcaption");
      quote.textContent = entry.quote;
      author.textContent = entry.name;
      figure.append(quote, author);
      section.querySelector(".grid").append(figure);
    }
    section.hidden = !section.querySelector("figure");
  } catch {
    // Optional content stays hidden if the file is unavailable or malformed.
  }
})();

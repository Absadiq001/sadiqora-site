// The header, menu and footer all use these same destinations.
(() => {
  const pages = [
    ["Home", "/"],
    ["Research Desk", "/research-desk.html"],
    ["Future Skills", "/future-skills.html"],
    ["Exam Prep", "/exam-prep.html"],
    ["Sadiqora CBT", "/cbt.html"],
    ["Videos", "/videos.html"],
    ["The Circle", "/circle.html"],
    ["Books", "/books.html"]
  ];
  const contacts = [
    ["WhatsApp", "https://wa.me/2348148506614?text=Hello%20Abubakar%2C%20I%20found%20you%20through%20the%20Sadiqora%20website."],
    ["Email", "mailto:sadiqorahelpdesk@gmail.com"],
    ["LinkedIn", "https://linkedin.com/in/absadiq"],
    ["YouTube", "https://youtube.com/@sadiqora"]
  ];
  const current = location.pathname === "/index.html" ? "/" : location.pathname;
  const links = pages.map(([label, href]) =>
    `<a href="${href}"${href === current ? ' aria-current="page"' : ''}>${label}</a>`
  ).join("");
  const brand = `<a class="sq-brand" href="/">
    <img src="/images/sadiqora-mark.png" width="48" height="48" alt="">
    <span>SADIQORA <span>INNOVATIONS</span></span></a>`;
  const contact = `<div class="sq-contact">${contacts.map(([label, href]) =>
    `<a href="${href}">${label}</a>`).join("")}</div>`;

  document.querySelector("[data-sq-nav]").innerHTML = `
    <a class="skip" href="#main">Skip to content</a>
    <div class="wrap sq-bar">
      ${brand}
      <div class="sq-actions">
        <a class="sq-gold" href="/circle.html#join">Join the Circle</a>
        <button class="sq-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="sq-panel">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16"/></svg>
          <span>Menu</span>
        </button>
      </div>
    </div>`;
  document.body.insertAdjacentHTML("beforeend", `
    <footer class="dark">
      <div class="wrap sq-footer">
        <div>${brand}<p>Simplifying complexity. Empowering growth.</p></div>
        <nav aria-label="Footer">${links}</nav>
        <div id="contact"><h2>Contact</h2>${contact}</div>
      </div>
    </footer>
    <dialog id="sq-panel" aria-label="Site menu">
      <div class="sq-inner">
        <div class="sq-top">Menu
          <button type="button" class="sq-close" aria-label="Close menu" autofocus>×</button>
        </div>
        <nav aria-label="Main">${links}</nav>
        ${contact}
      </div>
    </dialog>`);
  document.querySelectorAll("[data-contact]").forEach(slot => slot.innerHTML = contact);

  const openBtn = document.querySelector(".sq-btn");
  const panel = document.getElementById("sq-panel");
  const closeBtn = panel.querySelector(".sq-close");
  const last = panel.querySelector(".sq-contact a:last-child");

  openBtn.addEventListener("click", () => {
    document.body.classList.add("sq-lock");
    openBtn.setAttribute("aria-expanded", "true");
    panel.showModal();
  });
  // A modal dialog makes the underlying page inert and handles Escape.
  panel.addEventListener("click", event => {
    if (event.target === panel || event.target.closest("a, button")) panel.close();
  });
  panel.addEventListener("close", () => {
    document.body.classList.remove("sq-lock");
    openBtn.setAttribute("aria-expanded", "false");
    openBtn.focus({preventScroll: true});
  });
  panel.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;
    const [from, to] = event.shiftKey ? [closeBtn, last] : [last, closeBtn];
    if (document.activeElement === from) {
      event.preventDefault();
      to.focus();
    }
  });

  // Vercel serves this first-party endpoint only on deployed sites.
  if (!["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) && location.protocol === "https:") {
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    const insights = document.createElement("script");
    insights.defer = true;
    insights.src = "/_vercel/insights/script.js";
    document.head.append(insights);
  }
})();

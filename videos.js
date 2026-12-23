(() => {
  const grid = document.querySelector("[data-videos]");
  const filters = document.querySelector(".filters");
  const status = document.getElementById("video-count");
  const schema = document.createElement("script");
  schema.type = "application/ld+json";
  const site = "https://sadiqora-site.vercel.app";
  const embed = video => "https://www.youtube-nocookie.com/embed/" + video.youtubeId;
  const thumbnail = video => video.thumbnail || "/images/og-card.png";

  function make(tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  }

  function card(video) {
    const article = make("article");
    article.className = "video stack";
    article.id = "video-" + video.youtubeId;
    const button = make("button");
    button.className = "sq-vid";
    button.type = "button";
    button.setAttribute("aria-label", "Play " + video.title);
    const image = make("img");
    image.src = thumbnail(video);
    image.alt = "";
    image.loading = "lazy";
    image.width = 640;
    image.height = 360;
    button.append(image);
    button.addEventListener("click", () => {
      const player = make("iframe");
      player.src = embed(video) + "?autoplay=1&rel=0&playsinline=1";
      player.title = video.title;
      player.allow = "autoplay; encrypted-media; picture-in-picture";
      player.allowFullscreen = true;
      if (video.short) player.className = "short";
      button.replaceWith(player);
      player.focus();
    });
    const category = make("span", video.category);
    category.className = "eyebrow";
    const link = make("a", video.credit ? "By " + video.credit + " on YouTube" : "Watch on YouTube");
    link.href = "https://www.youtube.com/watch?v=" + video.youtubeId;
    article.append(button, category, make("h3", video.title), make("p", video.description), link);
    return article;
  }

  function render(videos) {
    grid.replaceChildren(...videos.map(card));
    if (status) status.textContent = videos.length ? videos.length + (videos.length === 1 ? " video" : " videos") :
      "No videos in this category yet. You can suggest a topic below.";
    schema.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": videos.map(video => ({
        "@type": "VideoObject",
        name: video.title,
        description: video.description,
        thumbnailUrl: site + thumbnail(video),
        embedUrl: embed(video),
        uploadDate: video.uploadDate
      }))
    });
    document.head.append(schema);
  }

  async function init() {
    const response = await fetch("/videos.json");
    if (!response.ok) throw new Error("Video library unavailable");
    const data = await response.json();
    const videos = data.videos.filter(v => /^[\w-]{11}$/.test(v.youtubeId) && v.title && v.category && v.description)
      .sort((a, b) => a.order - b.order);
    if (!filters) {
      render(videos.filter(v => !v.credit).slice(0, Number(grid.dataset.videos)));
      return;
    }
    const categories = new Set([...data.categories, ...videos.map(v => v.category)]);
    function choose(category) {
      for (const button of filters.children) {
        button.setAttribute("aria-pressed", String(button.textContent === category));
      }
      render(videos.filter(v => category === "All" || v.category === category));
    }
    for (const category of ["All", ...categories]) {
      const button = make("button", category);
      button.type = "button";
      button.addEventListener("click", () => {
        choose(category);
        const url = new URL(location.href);
        url.hash = "";
        if (category === "All") url.searchParams.delete("category");
        else url.searchParams.set("category", category);
        history.replaceState(null, "", url);
      });
      filters.append(button);
    }
    filters.hidden = false;
    // Preserve links to the original topic shelves.
    const aliases = {"#geoscience": "Geoscience", "#rec-geo": "Geoscience", "#skills": "Future Skills", "#rec-skills": "Future Skills"};
    const category = new URLSearchParams(location.search).get("category") || aliases[location.hash];
    choose(categories.has(category) ? category : "All");
    const target = aliases[location.hash] ? filters : document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }

  init().catch(() => {
    if (status) status.textContent = "The library couldn’t load. Please try again later.";
  });
})();

// WordPress content loader for blog/newsletters/videos using local theme routes.
(function () {
  const WP_SITE = "https://drbretsky.com";
  const API_BASE = `${WP_SITE}/wp-json/wp/v2`;

  function stripHtml(html) {
    const temp = document.createElement("div");
    temp.innerHTML = html || "";
    return (temp.textContent || temp.innerText || "").trim();
  }

  function fmtDate(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  }

  function currentInPagesDir() {
    return window.location.pathname.includes("/pages/");
  }

  function localPostUrl(id) {
    return currentInPagesDir() ? `post.html?id=${id}` : `pages/post.html?id=${id}`;
  }

  function currentPage() {
    const path = window.location.pathname.toLowerCase();
    if (path.endsWith("/blog.html") || path === "/blog.html") return "latest-blog";
    if (path.endsWith("/all-blogs.html") || path === "/all-blogs.html") return "all-blogs";
    return "other";
  }

  async function getJson(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`WP API error ${res.status}`);
    return res.json();
  }

  function pickType(post, categoryMap) {
    const names = (post.categories || [])
      .map((id) => String(categoryMap.get(id) || "").toLowerCase())
      .filter(Boolean);
    const joined = names.join(" ");
    if (joined.includes("newsletter")) return "newsletter";
    if (joined.includes("video")) return "video";
    if (joined.includes("essay")) return "essay";
    return "blog";
  }

  function categoryLabel(post, categoryMap) {
    const first = (post.categories || [])[0];
    return categoryMap.get(first) || "Post";
  }

  async function loadData() {
    const categories = await getJson(`${API_BASE}/categories?per_page=100`);
    const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
    const posts = [];
    for (let page = 1; page <= 5; page += 1) {
      const chunk = await getJson(`${API_BASE}/posts?per_page=20&page=${page}`);
      posts.push(...chunk);
      if (chunk.length < 20) break;
    }
    return { posts, categoryMap };
  }

  function renderHome(posts, categoryMap) {
    const featured = document.querySelector(".featured-hed");
    if (!featured) return;

    const blogs = posts.filter((p) => pickType(p, categoryMap) === "blog");
    const newsletters = posts.filter((p) => pickType(p, categoryMap) === "newsletter");

    if (blogs.length) {
      const f = blogs[0];
      const fDate = document.querySelector(".featured-date");
      const fDeck = document.querySelector(".featured-dek");
      const fLink = document.querySelector(".hero-left .btn.btn-link");
      if (fDate) fDate.textContent = `${fmtDate(f.date)} · ${categoryLabel(f, categoryMap)}`;
      featured.textContent = stripHtml(f.title.rendered);
      if (fDeck) fDeck.textContent = stripHtml(f.excerpt.rendered);
      if (fLink) fLink.href = localPostUrl(f.id);
    }

    const recentCards = Array.from(document.querySelectorAll(".recent-post"));
    recentCards.forEach((card, idx) => {
      const p = blogs[idx + 1];
      if (!p) return;
      card.href = localPostUrl(p.id);
      const d = card.querySelector(".rp-date");
      const t = card.querySelector(".rp-title");
      const e = card.querySelector(".rp-dek");
      if (d) d.textContent = fmtDate(p.date);
      if (t) t.textContent = stripHtml(p.title.rendered);
      if (e) e.textContent = stripHtml(p.excerpt.rendered);
    });

    const nlCards = Array.from(document.querySelectorAll(".newsletter-item"));
    nlCards.forEach((card, idx) => {
      const p = newsletters[idx];
      if (!p) return;
      card.href = localPostUrl(p.id);
      const kicker = card.querySelector(".essay-kicker");
      const title = card.querySelector(".essay-title");
      const desc = card.querySelector(".essay-desc");
      if (kicker) kicker.textContent = fmtDate(p.date);
      if (title) title.textContent = stripHtml(p.title.rendered);
      if (desc) desc.textContent = stripHtml(p.excerpt.rendered);
    });
  }

  function renderBlogPage(posts, categoryMap) {
    const grid = document.querySelector(".blog-grid");
    if (!grid || !document.title.includes("Blog")) return;
    const page = currentPage();
    if (page === "other") return;

    const allBlogs = posts.filter((p) => pickType(p, categoryMap) === "blog");
    const visibleBlogs = page === "latest-blog" ? allBlogs.slice(0, 4) : allBlogs;
    if (!visibleBlogs.length) return;

    grid.innerHTML = visibleBlogs
      .map((p, idx) => `
        <a href="${localPostUrl(p.id)}" class="blog-card${idx === 0 ? " blog-card--featured" : ""}">
          <div class="bc-meta">
            <span class="bc-date">${fmtDate(p.date)}</span>
            <span class="bc-tag">${categoryLabel(p, categoryMap)}</span>
          </div>
          <h2 class="bc-title">${stripHtml(p.title.rendered)}</h2>
          <p class="bc-excerpt">${stripHtml(p.excerpt.rendered)}</p>
          <span class="bc-link">Read more →</span>
        </a>
      `)
      .join("");

    const countLabel = document.querySelector(".sec-label span:last-child");
    if (countLabel) {
      countLabel.textContent = page === "latest-blog"
        ? `Showing latest ${visibleBlogs.length}`
        : `Showing all ${visibleBlogs.length}`;
    }

    const pagination = document.querySelector(".blog-pagination");
    if (pagination) pagination.style.display = "none";
  }

  function renderNewslettersPage(posts, categoryMap) {
    const grid = document.querySelector("#newsletter-grid");
    if (!grid) return;
    const newsletters = posts.filter((p) => pickType(p, categoryMap) === "newsletter");
    if (!newsletters.length) {
      grid.innerHTML = `<div class="blog-card"><h2 class="bc-title">No newsletters found yet.</h2></div>`;
      return;
    }
    document.querySelector("#newsletter-count").textContent = `${newsletters.length} loaded`;
    grid.innerHTML = newsletters
      .map((p, idx) => `
        <a href="${localPostUrl(p.id)}" class="blog-card${idx === 0 ? " blog-card--featured" : ""}">
          <div class="bc-meta">
            <span class="bc-date">${fmtDate(p.date)}</span>
            <span class="bc-tag">Newsletter</span>
          </div>
          <h2 class="bc-title">${stripHtml(p.title.rendered)}</h2>
          <p class="bc-excerpt">${stripHtml(p.excerpt.rendered)}</p>
          <span class="bc-link">Read issue →</span>
        </a>
      `)
      .join("");
  }

  function renderVideosPage(posts, categoryMap) {
    const grid = document.querySelector("#videos-grid");
    if (!grid) return;
    const videos = posts.filter((p) => pickType(p, categoryMap) === "video");
    if (!videos.length) {
      grid.innerHTML = `<div class="video-card"><div class="video-info"><h3>No videos found yet.</h3><p>Add video posts in WordPress category "Videos".</p></div></div>`;
      document.querySelector("#video-count").textContent = "0 loaded";
      return;
    }
    document.querySelector("#video-count").textContent = `${videos.length} loaded`;
    grid.innerHTML = videos
      .slice(0, 8)
      .map((p) => `
        <a href="${localPostUrl(p.id)}" class="video-card">
          <div class="video-embed">
            <div class="video-play"></div>
            <span class="video-placeholder-text">${fmtDate(p.date)}</span>
          </div>
          <div class="video-info">
            <h3>${stripHtml(p.title.rendered)}</h3>
            <p>${stripHtml(p.excerpt.rendered)}</p>
          </div>
        </a>
      `)
      .join("");
  }

  function renderPostDetail(posts, categoryMap) {
    const content = document.querySelector("#post-content");
    if (!content) return;
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id"));
    if (!id) {
      content.innerHTML = "<p>Missing post id.</p>";
      return;
    }
    const p = posts.find((x) => x.id === id);
    if (!p) {
      content.innerHTML = "<p>Post not found.</p>";
      return;
    }
    const title = stripHtml(p.title.rendered);
    document.title = `${title} — Dr. Philip Bretsky`;
    document.querySelector("#post-title").textContent = title;
    document.querySelector("#post-subtitle").textContent = stripHtml(p.excerpt.rendered);
    document.querySelector("#post-date").textContent = fmtDate(p.date);
    document.querySelector("#post-category").textContent = categoryLabel(p, categoryMap);
    document.querySelector("#post-type-label").textContent = categoryLabel(p, categoryMap);
    document.querySelector("#post-crumb").textContent = title;
    content.innerHTML = p.content && p.content.rendered ? p.content.rendered : "<p>No content.</p>";
  }

  async function init() {
    try {
      const { posts, categoryMap } = await loadData();
      renderHome(posts, categoryMap);
      renderBlogPage(posts, categoryMap);
      renderNewslettersPage(posts, categoryMap);
      renderVideosPage(posts, categoryMap);
      renderPostDetail(posts, categoryMap);
    } catch (err) {
      console.warn(err);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* Blog listing and single article rendering. */
window.MRH_BLOG = (function () {
  const H = window.MRH;

  function renderBody(md) {
    return String(md || "")
      .split(/\n{2,}/)
      .map(function (block) {
        const t = block.trim();
        if (!t) return "";
        if (/^###\s/.test(t)) return "<h3>" + H.esc(t.replace(/^###\s/, "")) + "</h3>";
        if (/^##\s/.test(t)) return "<h2>" + H.esc(t.replace(/^##\s/, "")) + "</h2>";
        if (/^>\s?/.test(t)) return "<blockquote>" + H.esc(t.replace(/^>\s?/gm, "")) + "</blockquote>";
        if (/^[-*]\s/.test(t)) {
          return "<ul>" + t.split("\n").map(function (li) {
            return "<li>" + H.esc(li.replace(/^[-*]\s/, "")) + "</li>";
          }).join("") + "</ul>";
        }
        return "<p>" + H.esc(t).replace(/\n/g, "<br>") + "</p>";
      })
      .join("");
  }

  function list(data) {
    const grid = H.$("[data-posts]");
    const filters = H.$("[data-post-filters]");
    const search = H.$("[data-post-search]");
    if (!grid) return;
    const posts = data.posts.slice().sort(function (a, b) { return new Date(b.date || 0) - new Date(a.date || 0); });
    if (!posts.length) {
      grid.innerHTML = '<div class="empty-state">No articles yet. New posts you add in the admin dashboard appear here.</div>';
      return;
    }
    let active = "All";
    let query = "";
    const cats = ["All"].concat(Array.from(new Set(posts.map(function (p) { return p.category || "Uncategorised"; }))));
    filters.innerHTML = cats.map(function (c) {
      return '<button class="filter-btn' + (c === "All" ? " active" : "") + '" data-cat="' + H.esc(c) + '">' + H.esc(c) + "</button>";
    }).join("");
    filters.onclick = function (e) {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      active = btn.getAttribute("data-cat");
      H.$$(".filter-btn", filters).forEach(function (b) { b.classList.toggle("active", b === btn); });
      draw();
    };
    if (search) {
      search.addEventListener("input", function () { query = search.value.toLowerCase().trim(); draw(); });
    }
    function draw() {
      const shown = posts.filter(function (p) {
        const inCat = active === "All" || (p.category || "Uncategorised") === active;
        const hay = ((p.title || "") + " " + (p.excerpt || "") + " " + (p.category || "")).toLowerCase();
        return inCat && (!query || hay.indexOf(query) !== -1);
      });
      grid.innerHTML = shown.length
        ? MRH_PAGES.postCards(shown)
        : '<div class="empty-state">No articles match that search.</div>';
      if (H.initReveal) H.initReveal();
    }
    draw();
  }

  function post(data) {
    const host = H.$("[data-post]");
    if (!host) return;
    const slug = new URLSearchParams(location.search).get("slug") || "";
    const item = data.posts.find(function (p) { return (p.slug || H.slugify(p.title)) === slug; });
    if (!item) {
      host.innerHTML = '<div class="empty-state">That article could not be found. <a href="blog.html" style="color:var(--cyan)">Back to the journal</a></div>';
      return;
    }
    document.title = item.title + " — Md Robiul Hasan";
    host.innerHTML =
      '<a class="back-link" href="blog.html">← All articles</a>' +
      '<div class="post-meta"><span>' + H.esc(H.fmtDate(item.date)) + "</span>" +
      (item.category ? "<span>· " + H.esc(item.category) + "</span>" : "") + "</div>" +
      "<h1 style=\"margin-top:8px\">" + H.esc(item.title) + "</h1>" +
      (item.cover ? '<img src="' + H.esc(item.cover) + '" alt="" style="border-radius:14px;margin:18px 0" />' : "") +
      '<div class="article-body">' + renderBody(item.body) + "</div>";
  }

  return { list: list, post: post };
})();

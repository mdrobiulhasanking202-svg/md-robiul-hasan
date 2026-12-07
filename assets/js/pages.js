/* =========================================================
   Page renderers. Each page calls MRH_PAGES.boot(data).
   ========================================================= */
window.MRH_PAGES = (function () {
  const H = window.MRH;

  function getPath(obj, path) {
    return path.split(".").reduce(function (acc, key) {
      if (acc == null) return undefined;
      const arr = key.match(/(\w+)(?:\[(\d+)\])?/);
      const v = acc[arr[1]];
      return arr[2] ? (v ? v[Number(arr[2])] : undefined) : v;
    }, obj);
  }

  function emptyState(message) {
    return '<div class="empty-state">' + H.esc(message) + "</div>";
  }

  function bindFields(data) {
    H.$$("[data-field]").forEach(function (el) {
      const value = getPath(data, el.getAttribute("data-field"));
      if (value == null || value === "") {
        el.textContent = el.textContent.trim() || "—";
        return;
      }
      el.innerHTML = H.text(value);
    });
    H.$$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  function avatar(data) {
    const node = H.$("[data-avatar]");
    if (!node) return;
    if (data.profile.photo) {
      node.innerHTML = '<img src="' + H.esc(data.profile.photo) + '" alt="Portrait of ' + H.esc(data.profile.name) + '" loading="lazy" />';
    } else {
      const initials = (data.profile.name || "MRH").split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 3).toUpperCase();
      node.innerHTML = '<span class="avatar-initial">' + H.esc(initials) + '</span>';
    }
  }

  function skills(data) {
    const wrap = H.$("#skillsGrid");
    if (!wrap) return;
    if (!data.skills.length) { wrap.innerHTML = emptyState("No skills added yet. Add them from the admin dashboard."); return; }
    wrap.innerHTML = data.skills.map(function (s) {
      const level = s.level == null || s.level === "" ? null : Math.max(0, Math.min(100, Number(s.level)));
      return '<div class="skill reveal"><div class="skill-name"><span>' + H.esc(s.name) + "</span>" +
        (level == null ? '<span class="chip chip-accent">skill</span>' : '<span class="muted small">' + level + "%</span>") +
        "</div>" + (level == null ? "" : '<div class="bar"><span data-level="' + level + '"></span></div>') + "</div>";
    }).join("");
    requestAnimationFrame(function () {
      H.$$("[data-level]").forEach(function (bar) { bar.style.width = bar.getAttribute("data-level") + "%"; });
    });
  }

  function projects(data) {
    const wrap = H.$("#projectsGrid");
    if (!wrap) return;
    if (!data.projects.length) { wrap.innerHTML = emptyState("No projects yet. Add your first project in the admin dashboard."); return; }
    wrap.innerHTML = data.projects.map(function (p) {
      const thumb = p.thumb
        ? '<img src="' + H.esc(p.thumb) + '" alt="' + H.esc(p.title) + '" loading="lazy" />'
        : "Project thumbnail";
      return '<article class="card project-card reveal">' +
        '<div class="project-thumb">' + thumb + "</div>" +
        (p.status ? '<span class="chip chip-accent">' + H.esc(p.status) + "</span>" : "") +
        "<h3 style=\"margin-top:10px\">" + H.esc(p.title) + "</h3>" +
        '<p class="muted small">' + H.text(p.description) + "</p>" +
        '<ul class="chips">' + (p.tech || []).map(function (t) { return '<li class="chip">' + H.esc(t) + "</li>"; }).join("") + "</ul>" +
        '<div class="project-links">' +
        (p.repo ? '<a href="' + H.esc(H.link(p.repo)) + '" target="_blank" rel="noopener">Repository ↗</a>' : "") +
        (p.demo ? '<a href="' + H.esc(H.link(p.demo)) + '" target="_blank" rel="noopener">Live demo ↗</a>' : "") +
        "</div></article>";
    }).join("");
  }

  function timeline(data) {
    const wrap = H.$("#timelineWrap");
    if (!wrap) return;
    if (!data.timeline.length) { wrap.innerHTML = emptyState("Your life timeline is waiting for its first entry."); return; }
    wrap.innerHTML = '<div class="timeline reveal">' + data.timeline.map(function (t) {
      return '<div class="tl-item"><div class="tl-date">' + H.esc(t.date || "") + (t.category ? " · " + H.esc(t.category) : "") + "</div>" +
        "<h3>" + H.esc(t.title) + "</h3><p class=\"muted small\">" + H.text(t.description) + "</p>" +
        (t.photo ? '<img src="' + H.esc(t.photo) + '" alt="' + H.esc(t.title) + '" style="max-width:320px;border-radius:10px;margin-top:8px" loading="lazy" />' : "") +
        "</div>";
    }).join("") + "</div>";
  }

  function education(data) {
    const wrap = H.$("#educationGrid");
    if (!wrap) return;
    if (!data.education.length) { wrap.innerHTML = emptyState("No education entries yet."); return; }
    wrap.innerHTML = data.education.map(function (e) {
      const span = [e.start, e.end].filter(Boolean).join(" – ");
      return '<div class="card reveal"><div class="post-meta">' + H.esc(span) + "</div><h3>" + H.esc(e.degree) + "</h3>" +
        '<p class="muted small">' + H.esc(e.institution) + " · " + H.esc(e.subject) + "</p>" +
        '<p class="muted small">' + H.text(e.description) + "</p>" +
        '<p class="small muted">' + H.esc(e.location) + "</p>" +
        (e.certificate ? '<a class="project-links" href="' + H.esc(H.link(e.certificate)) + '" target="_blank" rel="noopener">Certificate ↗</a>' : "") +
        "</div>";
    }).join("");
  }

  function achievements(data) {
    const wrap = H.$("#achievementsGrid");
    if (!wrap) return;
    if (!data.achievements.length) { wrap.innerHTML = emptyState("Certificates and achievements will appear here once added."); return; }
    wrap.innerHTML = data.achievements.map(function (a) {
      const media = a.image
        ? (/\.pdf($|\?)/i.test(a.image)
          ? '<iframe src="' + H.esc(a.image) + '" title="' + H.esc(a.title) + '" style="width:100%;height:220px;border:1px solid var(--border);border-radius:10px"></iframe>'
          : '<img src="' + H.esc(a.image) + '" alt="' + H.esc(a.title) + '" style="border-radius:10px;margin-bottom:12px" loading="lazy" />')
        : "";
      return '<div class="card reveal">' + media + "<h3>" + H.esc(a.title) + "</h3>" +
        '<p class="post-meta">' + H.esc(a.org) + (a.date ? " · " + H.esc(H.fmtDate(a.date)) : "") + "</p>" +
        '<p class="muted small">' + H.text(a.description) + "</p>" +
        (a.verifyUrl ? '<div class="project-links"><a href="' + H.esc(H.link(a.verifyUrl)) + '" target="_blank" rel="noopener">Verify ↗</a></div>' : "") +
        "</div>";
    }).join("");
  }

  function volunteering(data) {
    const wrap = H.$("#volunteerGrid");
    if (!wrap) return;
    if (!data.volunteering.length) { wrap.innerHTML = emptyState("Social and volunteering work will be listed here."); return; }
    wrap.innerHTML = data.volunteering.map(function (v) {
      return '<div class="card reveal"><h3>' + H.esc(v.organization) + "</h3>" +
        '<p class="post-meta">' + H.esc(v.role) + "</p>" +
        '<ul class="chips" style="margin-top:10px">' + (v.activities || []).map(function (a) { return '<li class="chip">' + H.esc(a) + "</li>"; }).join("") + "</ul>" +
        '<p class="muted small" style="margin-top:10px">' + H.text(v.projects) + "</p>" +
        ((v.photos || []).length ? '<div class="panel-photos">' + v.photos.map(function (p) { return '<img src="' + H.esc(p) + '" alt="Event photo" loading="lazy" />'; }).join("") + "</div>" : "") +
        "</div>";
    }).join("");
  }

  function gallery(data) {
    const grid = H.$("#galleryGrid");
    const filters = H.$("#galleryFilters");
    if (!grid) return;
    const box = H.$("#lightbox");
    const img = H.$("#lightboxImg");
    const cap = H.$("#lightboxCap");
    let active = "All";

    if (!data.gallery.length) {
      grid.innerHTML = emptyState("The gallery is empty. Upload photos from the admin dashboard.");
      if (filters) filters.innerHTML = "";
      return;
    }
    const cats = ["All"].concat(Array.from(new Set(data.gallery.map(function (g) { return g.category || "Uncategorised"; }))));
    if (filters) {
      filters.innerHTML = cats.map(function (c) {
        return '<button class="filter-btn' + (c === active ? " active" : "") + '" data-filter="' + H.esc(c) + '">' + H.esc(c) + "</button>";
      }).join("");
      filters.onclick = function (e) {
        const btn = e.target.closest("[data-filter]");
        if (!btn) return;
        active = btn.getAttribute("data-filter");
        H.$$(".filter-btn", filters).forEach(function (b) { b.classList.toggle("active", b === btn); });
        draw();
      };
    }
    grid.onclick = function (e) {
      const item = e.target.closest("[data-index]");
      if (!item || !box) return;
      const photo = data.gallery[Number(item.getAttribute("data-index"))];
      if (!photo || !photo.src) return;
      img.src = photo.src;
      img.alt = photo.caption || "Photo";
      cap.textContent = photo.caption || "";
      box.showModal();
    };
    if (box) box.addEventListener("click", function (e) { if (e.target === box) box.close(); });

    function draw() {
      const items = data.gallery
        .map(function (g, i) { return { g: g, i: i }; })
        .filter(function (o) { return active === "All" || (o.g.category || "Uncategorised") === active; });
      grid.innerHTML = items.length ? items.map(function (o) {
        const inner = o.g.src
          ? '<img src="' + H.esc(o.g.src) + '" alt="' + H.esc(o.g.caption || "Photo") + '" loading="lazy" />'
          : "Photo placeholder";
        return '<button class="g-item" data-index="' + o.i + '" aria-label="Open photo">' + inner +
          (o.g.caption ? '<span class="g-cap">' + H.esc(o.g.caption) + "</span>" : "") + "</button>";
      }).join("") : emptyState("No photos in this category yet.");
    }
    draw();
  }

  function postCards(posts, limit) {
    const sorted = posts.slice().sort(function (a, b) { return new Date(b.date || 0) - new Date(a.date || 0); });
    return (limit ? sorted.slice(0, limit) : sorted).map(function (p) {
      const slug = p.slug || H.slugify(p.title);
      return '<article class="card post-card reveal"><div class="post-meta">' +
        '<span>' + H.esc(H.fmtDate(p.date)) + "</span>" + (p.category ? "<span>· " + H.esc(p.category) + "</span>" : "") +
        "</div><h3>" + H.esc(p.title) + '</h3><p class="muted small">' + H.esc(p.excerpt || "") + "</p>" +
        '<a class="small" style="color:var(--cyan)" href="post.html?slug=' + encodeURIComponent(slug) + '">Read article →</a></article>';
    }).join("");
  }

  function latestPosts(data) {
    const wrap = H.$("#latestPosts");
    if (!wrap) return;
    if (!data.posts.length) { wrap.innerHTML = emptyState("No journal entries yet — write your first one in the admin dashboard."); return; }
    wrap.innerHTML = postCards(data.posts, 3);
  }

  function contactLinks(data) {
    const wrap = H.$("#contactLinks");
    if (!wrap) return;
    const s = data.social;
    const links = [
      ["Email", s.email ? "mailto:" + s.email : ""],
      ["GitHub", s.github], ["LinkedIn", s.linkedin], ["Telegram", s.telegram],
      ["WhatsApp", s.whatsapp], ["X", s.x], ["Website", s.website],
    ].filter(function (l) { return l[1]; });
    if (!links.length) {
      wrap.innerHTML = '<p class="muted small">Contact details will appear here once added.</p>';
      return;
    }
    wrap.innerHTML = links.map(function (l) {
      const href = l[1].indexOf("mailto:") === 0 ? l[1] : H.link(l[1]);
      return '<a class="chip" href="' + H.esc(href) + '" target="_blank" rel="noopener">' + H.esc(l[0]) + "</a>";
    }).join("");
  }

  function travelCounts(data) {
    H.$$('[data-count="travel-cities"]').forEach(function (el) { el.textContent = data.travel.length; });
    const countries = new Set(data.travel.map(function (t) { return (t.country || "").toLowerCase(); }).filter(Boolean));
    H.$$('[data-count="travel-countries"]').forEach(function (el) { el.textContent = countries.size; });
  }

  function boot(data) {
    bindFields(data);
    avatar(data);
    skills(data);
    projects(data);
    timeline(data);
    education(data);
    achievements(data);
    volunteering(data);
    gallery(data);
    latestPosts(data);
    contactLinks(data);
    travelCounts(data);
    const typing = H.$("[data-typing]");
    if (typing && data.profile.roles && data.profile.roles.length) {
      typing.setAttribute("data-phrases", JSON.stringify(data.profile.roles));
      if (H.initTyping) H.initTyping();
    }
    if (H.initClocks) H.initClocks(data.settings.clockCities);
    if (H.initContact) H.initContact(data);
    if (H.initReveal) H.initReveal();
    const yearNodes = H.$$("[data-year]");
    yearNodes.forEach(function (n) { n.textContent = new Date().getFullYear(); });
  }

  return { boot: boot, postCards: postCards, getPath: getPath, emptyState: emptyState };
})();

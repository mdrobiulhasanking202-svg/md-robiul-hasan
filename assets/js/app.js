/* =========================================================
   Shared behaviour: theme, nav, reveal, typing, clock, contact
   ========================================================= */
(function () {
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function isPlaceholder(text) {
    return typeof text === "string" && /^\s*\[.*\]\s*$/.test(text);
  }
  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function text(str) {
    if (str == null || str === "") return "";
    return isPlaceholder(str) ? '<span class="is-placeholder">' + esc(str) + "</span>" : esc(str);
  }
  function fmtDate(value) {
    if (!value) return "";
    const d = new Date(value);
    if (isNaN(d.getTime())) return value;
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function link(url) {
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;
    return "https://" + url.replace(/^\/+/, "");
  }
  function slugify(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  /* ---------- Theme ---------- */
  const THEME_KEY = "mrh_theme";
  function applyTheme(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    document.documentElement.style.colorScheme = mode;
    $$("[data-theme-toggle]").forEach(function (b) {
      b.textContent = mode === "light" ? "☾" : "☀";
      b.setAttribute("aria-label", mode === "light" ? "Switch to dark theme" : "Switch to light theme");
    });
  }
  function initTheme() {
    let mode = "dark";
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) mode = saved;
      else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) mode = "light";
    } catch (e) {}
    applyTheme(mode);
    $$("[data-theme-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
        applyTheme(next);
        try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      });
    });
  }

  /* ---------- Nav ---------- */
  function initNav() {
    const nav = $(".nav");
    const links = $(".nav-links");
    const menuBtn = $("[data-menu-toggle]");
    if (menuBtn && links) {
      menuBtn.addEventListener("click", function () {
        const open = links.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      links.addEventListener("click", function (e) {
        if (e.target.tagName === "A") {
          links.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
        }
      });
    }
    if (nav) {
      const onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 8); };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    // mark the current page in the nav
    const here = location.pathname.split("/").pop() || "index.html";
    $$(".nav-links a").forEach(function (a) {
      const target = a.getAttribute("href").split("/").pop();
      if (target === here) a.setAttribute("aria-current", "page");
    });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    const items = $$(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (i) { i.classList.add("in"); });
      return;
    }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (i) { io.observe(i); });
  }

  /* ---------- Typing animation ---------- */
  function initTyping() {
    const el = $("[data-typing]");
    if (!el) return;
    let phrases = [];
    try { phrases = JSON.parse(el.getAttribute("data-phrases") || "[]"); } catch (e) {}
    if (!phrases.length) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = phrases[0];
      return;
    }
    let p = 0, i = 0, deleting = false;
    function tick() {
      const word = phrases[p % phrases.length];
      i += deleting ? -1 : 1;
      el.textContent = word.slice(0, i);
      let delay = deleting ? 40 : 75;
      if (!deleting && i === word.length) { deleting = true; delay = 1700; }
      else if (deleting && i === 0) { deleting = false; p++; delay = 350; }
      setTimeout(tick, delay);
    }
    tick();
  }

  /* ---------- World clock ---------- */
  function initClocks(cities) {
    const wrap = $("[data-clocks]");
    if (!wrap || !cities || !cities.length) return;
    wrap.innerHTML = cities.map(function (c) {
      return '<div class="clock"><div class="clock-time" data-tz="' + esc(c.tz) + '">--:--</div>' +
        '<div class="clock-label">' + esc(c.label) + "</div></div>";
    }).join("");
    function tick() {
      $$("[data-tz]", wrap).forEach(function (node) {
        const tz = node.getAttribute("data-tz");
        try {
          node.textContent = new Intl.DateTimeFormat("en-GB", {
            timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false,
          }).format(new Date());
        } catch (e) { node.textContent = "—"; }
      });
    }
    tick();
    setInterval(tick, 15000);
  }

  /* ---------- Contact form ---------- */
  function initContact(data) {
    const form = $("[data-contact-form]");
    if (!form) return;
    const status = $("[data-contact-status]", form);
    const email = data && data.social ? data.social.email : "";
    const endpoint = data && data.settings ? data.settings.formEndpoint : "";

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const mail = form.elements.email.value.trim();
      const message = form.elements.message.value.trim();
      const honey = form.elements.website ? form.elements.website.value : "";
      $$(".field-error", form).forEach(function (n) { n.textContent = ""; });
      let ok = true;
      if (name.length < 2) { $('[data-err="name"]', form).textContent = "Please enter your name."; ok = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { $('[data-err="email"]', form).textContent = "Please enter a valid email."; ok = false; }
      if (message.length < 10) { $('[data-err="message"]', form).textContent = "Please write at least 10 characters."; ok = false; }
      if (!ok) return;
      if (honey) return; // silent spam trap

      if (!endpoint) {
        // No endpoint configured yet: fall back to the visitor's mail app.
        if (email) {
          const subject = encodeURIComponent("Website message from " + name);
          const body = encodeURIComponent(message + "\n\nFrom: " + name + " <" + mail + ">");
          window.location.href = "mailto:" + email + "?subject=" + subject + "&body=" + body;
          status.textContent = "Opening your email app…";
        } else {
          status.textContent = "The contact form is not connected yet. Add an email or a form endpoint in the admin settings.";
        }
        return;
      }

      status.textContent = "Sending…";
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name: name, email: mail, message: message }),
        });
        if (!res.ok) throw new Error("Request failed");
        form.reset();
        status.textContent = "Thank you — your message has been sent.";
      } catch (err) {
        status.textContent = "Sorry, sending failed. Please email directly instead.";
      }
    });
  }

  /* ---------- Export helpers ---------- */
  window.MRH = {
    $: $, $$: $$, esc: esc, text: text, fmtDate: fmtDate, link: link,
    slugify: slugify, isPlaceholder: isPlaceholder, initClocks: initClocks,
    initTyping: initTyping, initReveal: initReveal, initContact: initContact,
  };

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initNav();
    initReveal();
    initTyping();
  });
})();

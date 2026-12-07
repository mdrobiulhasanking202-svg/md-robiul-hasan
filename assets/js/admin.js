/* =========================================================
   Local admin dashboard.
   Edits are saved in this browser and exported as site-data.json.
   This is a convenience editor, not server-side authentication.
   ========================================================= */
(async function () {
  const H = window.MRH;
  const $ = H.$;
  const HASH_KEY = "mrh_admin_hash";
  const SESSION_KEY = "mrh_admin_session";
  const gate = $("#gate");
  const dash = $("#dash");
  let data = await SiteData.loadAsync();

  /* ---------- passphrase handling ---------- */
  async function hash(text) {
    if (window.crypto && window.crypto.subtle && window.isSecureContext) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    }
    // Fallback for file:// previews only.
    let h = 0;
    for (let i = 0; i < text.length; i++) { h = (h * 31 + text.charCodeAt(i)) | 0; }
    return "w" + Math.abs(h).toString(16) + text.length;
  }

  function showGate() {
    gate.hidden = false;
    dash.hidden = true;
    const stored = localStorage.getItem(HASH_KEY);
    const confirmWrap = $("#confirmWrap");
    const intro = $("#gateIntro");
    if (!stored) {
      $("#gateLabel").textContent = "Choose a passphrase";
      $("#gateSubmit").textContent = "Set passphrase";
      intro.textContent = "First run: create the passphrase you will use to open this dashboard on this device.";
      confirmWrap.hidden = false;
    } else {
      $("#gateLabel").textContent = "Passphrase";
      $("#gateSubmit").textContent = "Unlock";
      intro.textContent = "Enter your passphrase to manage the website content.";
      confirmWrap.hidden = true;
    }
  }

  $("#gateForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    const form = e.target;
    const value = form.elements.passphrase.value;
    const confirm = form.elements.confirm.value;
    const err = $("#gateError");
    err.textContent = "";
    const stored = localStorage.getItem(HASH_KEY);
    if (!stored) {
      if (value.length < 8) { err.textContent = "Use at least 8 characters."; return; }
      if (value !== confirm) { err.textContent = "The two passphrases do not match."; return; }
      localStorage.setItem(HASH_KEY, await hash(value));
      sessionStorage.setItem(SESSION_KEY, "1");
      unlock();
      return;
    }
    if ((await hash(value)) !== stored) { err.textContent = "That passphrase is not correct."; return; }
    sessionStorage.setItem(SESSION_KEY, "1");
    unlock();
  });

  $("#adminSignOut").addEventListener("click", function () {
    sessionStorage.removeItem(SESSION_KEY);
    if (!dash.hidden) location.reload();
  });

  /* ---------- form helpers ---------- */
  function inputFor(name, type, value) {
    if (type === "long" || type === "huge") {
      return '<textarea name="' + name + '"' + (type === "huge" ? ' style="min-height:220px"' : "") + ">" + H.esc(value || "") + "</textarea>";
    }
    if (type === "number") {
      return '<input name="' + name + '" type="number" step="any" value="' + H.esc(value == null ? "" : value) + '" />';
    }
    return '<input name="' + name + '" type="text" value="' + H.esc(value == null ? "" : value) + '" />';
  }
  function toEditable(type, value) {
    if (type === "list") return (value || []).join(", ");
    if (type === "lines") return (value || []).join("\n");
    return value == null ? "" : value;
  }
  function fromEditable(type, raw) {
    if (type === "list") return raw.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    if (type === "lines") return raw.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    if (type === "number") return raw.trim() === "" ? null : Number(raw);
    return raw;
  }
  function fieldsHtml(entry, fields) {
    return fields.map(function (f) {
      return '<label class="field"><span>' + H.esc(f[1]) + "</span>" + inputFor(f[0], f[2], toEditable(f[2], entry[f[0]])) + "</label>";
    }).join("");
  }
  function collect(container, fields) {
    const out = {};
    fields.forEach(function (f) {
      const el = container.querySelector('[name="' + f[0] + '"]');
      out[f[0]] = fromEditable(f[2], el ? el.value : "");
    });
    return out;
  }

  function persist() {
    SiteData.saveLocal(data);
  }

  /* ---------- panels ---------- */
  function renderNav() {
    const nav = $("[data-admin-nav]");
    const entries = Object.keys(SiteData.SCHEMA);
    nav.innerHTML = entries.map(function (key, i) {
      return '<button data-section="' + key + '"' + (i === 0 ? ' class="active"' : "") + ">" + H.esc(SiteData.SCHEMA[key].label) + "</button>";
    }).join("");
    nav.onclick = function (e) {
      const btn = e.target.closest("[data-section]");
      if (!btn) return;
      H.$$("[data-section]", nav).forEach(function (b) { b.classList.toggle("active", b === btn); });
      H.$$("[data-panel]").forEach(function (p) {
        p.classList.toggle("active", p.getAttribute("data-panel") === btn.getAttribute("data-section"));
      });
    };
  }

  function renderPanels() {
    const host = $("[data-admin-panels]");
    host.innerHTML = Object.keys(SiteData.SCHEMA).map(function (key, i) {
      const schema = SiteData.SCHEMA[key];
      return '<div class="admin-panel' + (i === 0 ? " active" : "") + '" data-panel="' + key + '">' +
        "<h2 style=\"font-size:1.2rem\">" + H.esc(schema.label) + "</h2>" +
        (schema.type === "array" ? arrayPanel(key, schema) : objectPanel(key, schema)) +
        "</div>";
    }).join("");

    host.onclick = function (e) {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const key = btn.getAttribute("data-key");
      const action = btn.getAttribute("data-action");
      const index = Number(btn.getAttribute("data-index"));
      const list = data[key] || (data[key] = []);
      if (action === "add") {
        list.push({});
        persist();
        renderPanels();
      } else if (action === "delete") {
        if (!confirm("Delete this entry? This cannot be undone.")) return;
        list.splice(index, 1);
        persist();
        renderPanels();
      } else if (action === "edit") {
        const panel = btn.closest(".entry");
        const editor = panel.querySelector(".editor");
        editor.hidden = !editor.hidden;
      } else if (action === "save-entry") {
        const form = btn.closest(".editor");
        list[index] = Object.assign({}, list[index], collect(form, SiteData.SCHEMA[key].fields));
        persist();
        renderPanels();
      }
    };

    host.onsubmit = function (e) {
      e.preventDefault();
      const form = e.target;
      const key = form.getAttribute("data-object-form");
      if (!key) return;
      const next = Object.assign({}, data[key], collect(form, SiteData.SCHEMA[key].fields));
      data[key] = next;
      persist();
      const status = form.querySelector(".form-status");
      if (status) status.textContent = "Saved.";
    };
  }

  function objectPanel(key, schema) {
    return '<form class="card form" data-object-form="' + key + '">' +
      fieldsHtml(data[key] || {}, schema.fields) +
      '<div class="editor-actions"><button class="btn btn-sm" type="submit">Save changes</button><span class="form-status"></span></div></form>';
  }

  function arrayPanel(key, schema) {
    const list = data[key] || [];
    const rows = list.map(function (entry, index) {
      const title = entry[schema.fields[0][0]] || "Untitled entry";
      return '<div class="entry"><div class="entry-head"><strong>' + H.esc(String(title).slice(0, 70)) + "</strong>" +
        '<div class="entry-actions">' +
        '<button class="mini-btn" data-action="edit" data-key="' + key + '" data-index="' + index + '">Edit</button>' +
        '<button class="mini-btn danger" data-action="delete" data-key="' + key + '" data-index="' + index + '">Delete</button>' +
        "</div></div>" +
        '<div class="editor" hidden>' + fieldsHtml(entry, schema.fields) +
        '<div class="editor-actions"><button class="mini-btn" data-action="save-entry" data-key="' + key + '" data-index="' + index + '">Save entry</button></div>' +
        "</div></div>";
    }).join("");
    return '<div class="admin-toolbar"><button class="btn btn-sm" data-action="add" data-key="' + key + '">Add new</button>' +
      '<span class="muted small" style="align-self:center">' + list.length + " entries</span></div>" +
      (list.length ? rows : '<div class="empty-state">Nothing here yet. Use “Add new”.</div>');
  }

  /* ---------- import / export ---------- */
  $("#exportBtn").addEventListener("click", function () {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "site-data.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  $("#importInput").addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const parsed = JSON.parse(reader.result);
        data = SiteData.merge(SiteData.DEFAULTS, parsed);
        persist();
        renderPanels();
        alert("Content imported.");
      } catch (err) {
        alert("That file is not valid JSON.");
      }
    };
    reader.readAsText(file);
  });

  $("#resetBtn").addEventListener("click", function () {
    if (!confirm("Reset all content to the shipped defaults? Export a backup first.")) return;
    SiteData.clearLocal();
    data = SiteData.merge(SiteData.DEFAULTS, {});
    renderPanels();
  });

  /* ---------- boot ---------- */
  function unlock() {
    gate.hidden = true;
    dash.hidden = false;
    renderNav();
    renderPanels();
  }

  if (sessionStorage.getItem(SESSION_KEY) === "1") unlock();
  else showGate();
})();

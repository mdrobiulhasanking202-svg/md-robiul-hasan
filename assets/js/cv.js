/* Printable CV built from the same content as the website. */
window.MRH_CV = function (data) {
  const H = window.MRH;
  const p = data.profile;
  const s = data.social;
  const contact = [s.email, s.github, s.linkedin, s.telegram, s.website].filter(Boolean);

  const header = H.$("[data-cv-head]");
  if (header) {
    header.innerHTML = "<h1>" + H.esc(p.name) + "</h1>" +
      '<p class="cv-role">' + H.esc((p.roles || []).join(" · ")) + "</p>" +
      '<p class="cv-contact">' + (p.location ? H.esc(p.location) + " · " : "") +
      contact.map(function (c) { return "<span>" + H.esc(c) + "</span>"; }).join(" · ") + "</p>";
  }

  function block(id, title, html) {
    const node = H.$(id);
    if (!node) return;
    node.innerHTML = "<h2>" + H.esc(title) + "</h2>" + html;
  }

  block("[data-cv-profile]", "Profile", '<p class="muted">' + H.text(data.about.intro) + "</p>");

  block("[data-cv-education]", "Education", data.education.length
    ? data.education.map(function (e) {
        return '<div class="cv-item"><div class="cv-row"><strong>' + H.esc(e.degree) + "</strong><span>" + H.esc([e.start, e.end].filter(Boolean).join(" – ")) + "</span></div>" +
          '<div class="cv-sub">' + H.esc(e.institution) + (e.location ? " · " + H.esc(e.location) : "") + "</div>" +
          '<p class="muted">' + H.text(e.description) + "</p></div>";
      }).join("")
    : '<p class="muted">No education entries added yet.</p>');

  block("[data-cv-experience]", "Experience & involvement", data.volunteering.length || data.timeline.length
    ? data.volunteering.map(function (v) {
        return '<div class="cv-item"><div class="cv-row"><strong>' + H.esc(v.role) + "</strong><span></span></div>" +
          '<div class="cv-sub">' + H.esc(v.organization) + "</div>" +
          '<p class="muted">' + H.text(v.projects) + "</p></div>";
      }).join("") +
      data.timeline.map(function (t) {
        return '<div class="cv-item"><div class="cv-row"><strong>' + H.esc(t.title) + "</strong><span>" + H.esc(t.date) + "</span></div>" +
          '<p class="muted">' + H.text(t.description) + "</p></div>";
      }).join("")
    : '<p class="muted">No experience entries added yet.</p>');

  block("[data-cv-projects]", "Projects", data.projects.length
    ? data.projects.map(function (pr) {
        return '<div class="cv-item"><div class="cv-row"><strong>' + H.esc(pr.title) + "</strong><span>" + H.esc(pr.status || "") + "</span></div>" +
          '<p class="muted">' + H.text(pr.description) + '</p><div class="cv-sub">' + H.esc((pr.tech || []).join(", ")) + "</div></div>";
      }).join("")
    : '<p class="muted">No projects added yet.</p>');

  block("[data-cv-skills]", "Skills", data.skills.length
    ? '<p class="cv-skills">' + data.skills.map(function (k) {
        return "<span>" + H.esc(k.name) + (k.level != null && k.level !== "" ? " (" + Number(k.level) + "%)" : "") + "</span>";
      }).join("") + "</p>"
    : '<p class="muted">No skills added yet.</p>');

  block("[data-cv-achievements]", "Achievements & certificates", data.achievements.length
    ? data.achievements.map(function (a) {
        return '<div class="cv-item"><div class="cv-row"><strong>' + H.esc(a.title) + "</strong><span>" + H.esc(a.date ? H.fmtDate(a.date) : "") + "</span></div>" +
          '<div class="cv-sub">' + H.esc(a.org) + "</div></div>";
      }).join("")
    : '<p class="muted">No achievements added yet.</p>');

  const printBtn = H.$("[data-print-cv]");
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
};

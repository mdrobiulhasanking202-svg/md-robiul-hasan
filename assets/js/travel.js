/* =========================================================
   Travel journey map. Requires maplibre-gl (CDN in travel.html).
   ========================================================= */
window.MRH_TRAVEL = function (data) {
  const H = window.MRH;
  const panel = H.$("[data-travel-panel]");
  const listBox = H.$("[data-travel-list]");
  const statsBox = H.$("[data-travel-stats]");
  const locations = data.travel || [];
  let activeIndex = -1;

  const countries = new Set(locations.map(function (l) { return (l.country || "").toLowerCase(); }).filter(Boolean));
  if (statsBox) {
    statsBox.innerHTML =
      '<div class="stat"><div class="stat-value">' + locations.length + '</div><div class="stat-label">Cities visited</div></div>' +
      '<div class="stat"><div class="stat-value">' + countries.size + '</div><div class="stat-label">Countries</div></div>';
  }

  function panelHtml(loc) {
    if (!loc) {
      return '<h3>Pick a place</h3><p class="muted small">Choose a marker on the map or a city below to read the story behind it.</p>';
    }
    const photos = (loc.photos || []).filter(Boolean);
    return '<span class="eyebrow">Travel memory</span><h3>' + H.esc(loc.city) + "</h3>" +
      '<p class="muted small">' + H.esc(loc.country) + " · " + (loc.date ? H.esc(H.fmtDate(loc.date)) : "Date not added yet") + "</p>" +
      "<h4 style=\"margin-bottom:4px\">Memory</h4><p class=\"muted small\">" + H.text(loc.memory) + "</p>" +
      "<h4 style=\"margin-bottom:4px\">The trip</h4><p class=\"muted small\">" + H.text(loc.description) + "</p>" +
      (photos.length
        ? '<div class="panel-photos">' + photos.map(function (p) { return '<img src="' + H.esc(p) + '" alt="Photo of ' + H.esc(loc.city) + '" loading="lazy" />'; }).join("") + "</div>"
        : '<p class="notice">No photos added yet for this place.</p>') +
      '<p class="small" style="margin-top:16px"><a style="color:var(--cyan)" href="admin.html">Add photos and details in the admin dashboard →</a></p>';
  }

  function select(index, map) {
    activeIndex = index;
    const loc = locations[index];
    if (panel) panel.innerHTML = panelHtml(loc);
    H.$$(".travel-row", listBox || document).forEach(function (row) {
      row.classList.toggle("active", Number(row.getAttribute("data-i")) === index);
    });
    H.$$(".marker").forEach(function (m, i) { m.classList.toggle("active", i === index); });
    if (map && loc && typeof loc.lng === "number" && typeof loc.lat === "number") {
      map.flyTo({ center: [loc.lng, loc.lat], zoom: 6.2, speed: 0.9 });
    }
  }

  if (listBox) {
    if (!locations.length) {
      listBox.innerHTML = '<div class="empty-state">No travel locations yet.</div>';
    } else {
      listBox.innerHTML = locations.map(function (l, i) {
        return '<button class="travel-row" data-i="' + i + '"><span>' + H.esc(l.city) + '</span><span class="muted small">' + H.esc(l.country) + "</span></button>";
      }).join("");
      listBox.addEventListener("click", function (e) {
        const row = e.target.closest("[data-i]");
        if (row) select(Number(row.getAttribute("data-i")), window.__mrhMap);
      });
    }
  }
  if (panel) panel.innerHTML = panelHtml(locations[0] || null);

  const container = H.$("#map");
  if (!container) return;

  if (!window.maplibregl) {
    container.innerHTML = '<div style="display:grid;place-items:center;height:100%;padding:24px;text-align:center" class="muted small">The map library could not load. Check your connection, then reload.</div>';
    return;
  }

  const map = new maplibregl.Map({
    container: "map",
    style: (data.settings && data.settings.mapStyle) || "https://demotiles.maplibre.org/style.json",
    center: [55, 55],
    zoom: 2,
    attributionControl: true,
  });
  window.__mrhMap = map;
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), "bottom-right");
  map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");

  if (!locations.length) {
    panelHtml(null);
    return;
  }

  const bounds = new maplibregl.LngLatBounds();
  locations.forEach(function (loc, i) {
    const lat = Number(loc.lat), lng = Number(loc.lng);
    if (isNaN(lat) || isNaN(lng)) return;
    const el = document.createElement("button");
    el.className = "marker";
    el.type = "button";
    el.setAttribute("aria-label", loc.city + ", " + loc.country);
    el.addEventListener("click", function (e) {
      e.stopPropagation();
      select(i, map);
    });
    new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);
    bounds.extend([lng, lat]);
  });

  map.on("load", function () {
    if (!bounds.isEmpty()) map.fitBounds(bounds, { padding: 70, maxZoom: 5.5, duration: 900 });
  });
};

/* =========================================================
   Md Robiul Hasan — content store
   Everything the site shows lives here. You can edit this
   file by hand, or use admin.html and export site-data.json.
   ========================================================= */
window.SiteData = (function () {
  const STORAGE_KEY = "mrh_site_data_v1";

  const DEFAULTS = {
    profile: {
      name: "Md Robiul Hasan",
      roles: ["Full-Stack Developer", "UI/UX Designer", "Software Architect"],
      availability: "Open to opportunities",
      intro:
        "[Add your professional introduction here — one or two sentences about what you build and who you help.]",
      welcome: "[Add a short welcome message for visitors.]",
      photo: "",
      location: "[City, Country]",
      cvNote: "Print this page or use the button above to save it as a PDF.",
    },
    about: {
      intro: "[Write your personal introduction here.]",
      background: "[Your background, where you are from and how you started.]",
      interests: "[Your interests outside of work.]",
      goals: "[The personal goals you are working towards.]",
      aspirations: "[Your professional aspirations.]",
    },
    social: {
      email: "",
      github: "",
      linkedin: "",
      telegram: "",
      whatsapp: "",
      x: "",
      website: "",
    },
    skills: [
      { name: "C++", level: null },
      { name: "HTML", level: null },
      { name: "CSS", level: null },
      { name: "JavaScript", level: null },
      { name: "Programming", level: null },
      { name: "Web Development", level: null },
    ],
    projects: [
      {
        title: "Your first project",
        description:
          "[Replace this with a real project: what it does, who it is for, and what you learned building it.]",
        tech: ["Technology", "Technology"],
        thumb: "",
        repo: "",
        demo: "",
        status: "In progress",
      },
    ],
    timeline: [],
    education: [
      {
        institution: "[Institution name]",
        degree: "[Degree or qualification]",
        subject: "[Subject]",
        start: "[Start year]",
        end: "[End year]",
        location: "[Location]",
        description: "[Short description of your studies.]",
        certificate: "",
      },
    ],
    achievements: [],
    volunteering: [],
    gallery: [],
    posts: [],
    travel: [
      {
        city: "Moscow",
        country: "Russia",
        lat: 55.7558,
        lng: 37.6173,
        date: "",
        memory: "[Add your personal memory of this place.]",
        description: "[Add a description of the trip, the places you saw and what stood out.]",
        photos: [],
      },
      {
        city: "Khanty-Mansiysk",
        country: "Russia",
        lat: 61.0042,
        lng: 69.0019,
        date: "",
        memory: "[Add your personal memory of this place.]",
        description: "[Add a description of the trip, the places you saw and what stood out.]",
        photos: [],
      },
    ],
    settings: {
      tagline: "Personal portfolio, travel journal and digital profile",
      siteUrl: "",
      mapStyle: "https://demotiles.maplibre.org/style.json",
      formEndpoint: "",
      clockCities: [
        { label: "Moscow", tz: "Europe/Moscow" },
        { label: "Khanty-Mansiysk", tz: "Asia/Yekaterinburg" },
        { label: "London", tz: "Europe/London" },
        { label: "New York", tz: "America/New_York" },
        { label: "Tokyo", tz: "Asia/Tokyo" },
      ],
    },
  };

  /* Field definitions used by the admin dashboard forms. */
  const SCHEMA = {
    profile: {
      label: "Profile",
      type: "object",
      fields: [
        ["name", "Full name", "text"],
        ["roles", "Roles (comma separated)", "list"],
        ["availability", "Availability badge", "text"],
        ["location", "Location", "text"],
        ["photo", "Profile photo URL", "text"],
        ["intro", "Professional introduction", "long"],
        ["welcome", "Welcome message", "long"],
      ],
    },
    about: {
      label: "About",
      type: "object",
      fields: [
        ["intro", "Introduction", "long"],
        ["background", "Background", "long"],
        ["interests", "Interests", "long"],
        ["goals", "Personal goals", "long"],
        ["aspirations", "Professional aspirations", "long"],
      ],
    },
    social: {
      label: "Contact links",
      type: "object",
      fields: [
        ["email", "Email address", "text"],
        ["github", "GitHub URL", "text"],
        ["linkedin", "LinkedIn URL", "text"],
        ["telegram", "Telegram URL", "text"],
        ["whatsapp", "WhatsApp link", "text"],
        ["x", "X / Twitter URL", "text"],
        ["website", "Other website", "text"],
      ],
    },
    travel: {
      label: "Travel locations",
      type: "array",
      fields: [
        ["city", "City", "text"],
        ["country", "Country", "text"],
        ["lat", "Latitude", "number"],
        ["lng", "Longitude", "number"],
        ["date", "Travel date", "text"],
        ["memory", "Personal memory", "long"],
        ["description", "Travel description", "long"],
        ["photos", "Photo URLs (one per line)", "lines"],
      ],
    },
    timeline: {
      label: "Life timeline",
      type: "array",
      fields: [
        ["date", "Date / year", "text"],
        ["title", "Title", "text"],
        ["category", "Category", "text"],
        ["description", "Description", "long"],
        ["photo", "Photo URL", "text"],
      ],
    },
    education: {
      label: "Education",
      type: "array",
      fields: [
        ["institution", "Institution", "text"],
        ["degree", "Degree / qualification", "text"],
        ["subject", "Subject", "text"],
        ["start", "Start year", "text"],
        ["end", "End year", "text"],
        ["location", "Location", "text"],
        ["description", "Description", "long"],
        ["certificate", "Certificate URL", "text"],
      ],
    },
    skills: {
      label: "Skills",
      type: "array",
      fields: [
        ["name", "Skill", "text"],
        ["level", "Level 0-100 (leave empty to hide)", "number"],
      ],
    },
    projects: {
      label: "Projects",
      type: "array",
      fields: [
        ["title", "Title", "text"],
        ["description", "Description", "long"],
        ["tech", "Technologies (comma separated)", "list"],
        ["thumb", "Thumbnail URL", "text"],
        ["repo", "GitHub URL", "text"],
        ["demo", "Live demo URL", "text"],
        ["status", "Status", "text"],
      ],
    },
    achievements: {
      label: "Achievements",
      type: "array",
      fields: [
        ["title", "Title", "text"],
        ["org", "Issuing organisation", "text"],
        ["date", "Issue date", "text"],
        ["image", "Certificate image or PDF URL", "text"],
        ["verifyUrl", "Verification link", "text"],
        ["description", "Description", "long"],
      ],
    },
    volunteering: {
      label: "Social work",
      type: "array",
      fields: [
        ["organization", "Organisation", "text"],
        ["role", "Position & responsibilities", "text"],
        ["activities", "Activities (one per line)", "lines"],
        ["projects", "Projects", "long"],
        ["photos", "Event photo URLs (one per line)", "lines"],
        ["documents", "Supporting document URLs (one per line)", "lines"],
      ],
    },
    gallery: {
      label: "Photo gallery",
      type: "array",
      fields: [
        ["src", "Image URL", "text"],
        ["caption", "Caption", "text"],
        ["category", "Category", "text"],
      ],
    },
    posts: {
      label: "Blog posts",
      type: "array",
      fields: [
        ["title", "Title", "text"],
        ["slug", "URL slug", "text"],
        ["category", "Category", "text"],
        ["date", "Publication date", "text"],
        ["excerpt", "Short excerpt", "long"],
        ["cover", "Cover image URL", "text"],
        ["body", "Article body (blank line between paragraphs)", "huge"],
      ],
    },
    settings: {
      label: "Website settings",
      type: "object",
      fields: [
        ["tagline", "Tagline", "text"],
        ["siteUrl", "Public site URL", "text"],
        ["mapStyle", "MapLibre style URL", "text"],
        ["formEndpoint", "Contact form endpoint (Formspree etc.)", "text"],
      ],
    },
  };

  function isObject(v) {
    return v && typeof v === "object" && !Array.isArray(v);
  }

  function merge(base, over) {
    if (Array.isArray(over)) return over;
    if (!isObject(over)) return over === undefined ? base : over;
    const out = isObject(base) ? Object.assign({}, base) : {};
    Object.keys(over).forEach(function (k) {
      out[k] = merge(base ? base[k] : undefined, over[k]);
    });
    return out;
  }

  async function loadAsync() {
    let data = merge(DEFAULTS, {});
    // 1. Published content file, if present.
    try {
      const res = await fetch("assets/data.json", { cache: "no-store" });
      if (res.ok) data = merge(data, await res.json());
    } catch (e) {
      /* running from file:// or no data file yet */
    }
    // 2. Local edits made in the admin dashboard.
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) data = merge(data, JSON.parse(raw));
    } catch (e) {
      /* ignore corrupt local data */
    }
    return data;
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      /* ignore */
    }
    return null;
  }

  function saveLocal(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function clearLocal() {
    localStorage.removeItem(STORAGE_KEY);
  }

  return {
    DEFAULTS: DEFAULTS,
    SCHEMA: SCHEMA,
    loadAsync: loadAsync,
    loadLocal: loadLocal,
    saveLocal: saveLocal,
    clearLocal: clearLocal,
    merge: merge,
    STORAGE_KEY: STORAGE_KEY,
  };
})();

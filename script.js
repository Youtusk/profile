/**
 * YOUTUSK — Live Discord (Lanyard REST + WebSocket) & UI Controller
 */
(() => {
  const cfg = window.YOUTUSK_CONFIG;
  if (!cfg) return;

  const USER_ID = cfg.profile.discordUserId;
  const LANYARD_REST = `https://api.lanyard.rest/v1/users/${USER_ID}`;
  const LANYARD_WS = "wss://api.lanyard.rest/socket";
  const DISCORD_PROFILE_API = `https://dcdn.dstn.to/profile/${USER_ID}`;

  let latestLanyard = null;
  let activeTimerId = null;
  let wsSocket = null;
  let wsHeartbeat = null;
  let wsReconnect = null;

  /* Crisp unified SVG icon registry */
  const ICONS = {
    lock: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    arrowUpRight: `<svg class="project-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`,
    copy: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
    discord: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z"/></svg>`,
    github: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.648.5.5 5.648.5 12c0 5.084 3.292 9.395 7.86 10.918.575.106.785-.25.785-.556 0-.274-.01-1-.015-1.962-3.197.694-3.872-1.541-3.872-1.541-.523-1.328-1.277-1.681-1.277-1.681-1.044-.714.079-.699.079-.699 1.154.081 1.761 1.185 1.761 1.185 1.026 1.758 2.692 1.25 3.348.956.104-.743.402-1.25.731-1.538-2.552-.29-5.236-1.276-5.236-5.68 0-1.255.448-2.281 1.184-3.085-.119-.291-.513-1.46.112-3.044 0 0 .966-.309 3.164 1.179A11.02 11.02 0 0 1 12 6.068c.977.005 1.961.132 2.88.387 2.196-1.488 3.16-1.179 3.16-1.179.627 1.584.233 2.753.114 3.044.737.804 1.182 1.83 1.182 3.085 0 4.415-2.688 5.387-5.249 5.672.413.355.781 1.057.781 2.131 0 1.538-.014 2.778-.014 3.156 0 .309.208.668.792.555C20.212 21.391 23.5 17.082 23.5 12 23.5 5.648 18.352.5 12 .5Z"/></svg>`,
    youtube: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z"/></svg>`,
    twitch: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.265 2 2 5.93v14.37h5.134V22h2.874l2.72-2.7h4.228L22 14.27V2H4.265Zm15.922 11.45-3.022 3.022h-4.835l-2.569 2.57v-2.57H5.776V3.813h14.411V13.45Zm-3.928-6.498v5.288h-1.813V6.952h1.813Zm-4.835 0v5.288H9.61V6.952h1.814Z"/></svg>`,
    xbox: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.102 21.033C6.211 22.881 8.977 24 12 24c3.026 0 5.789-1.119 7.902-2.967 1.877-1.912-4.316-8.709-7.902-11.417-3.582 2.708-9.779 9.505-7.898 11.417ZM12 0C8.74 0 5.792 1.31 3.64 3.43c.014-.014 2.419-.734 6.135 2.099.493-.374.996-.716 1.503-1.015.49-.288.978-.51 1.462-.666.005-.002.011-.004.016-.005C15.998 2.662 18.67 3.314 20.36 3.43 18.208 1.31 15.26 0 12 0Zm9.546 4.782c-.121-.052-2.663-.708-6.648 2.573 3.428 3.647 6.953 9.756 6.235 12.164A11.946 11.946 0 0 0 24 12c0-2.752-.927-5.288-2.454-7.218Zm-19.092 0A11.946 11.946 0 0 0 0 12c0 2.881 1.016 5.524 2.707 7.589-.659-2.458 2.893-8.57 6.277-12.234C5.118 4.074 2.575 4.73 2.454 4.782Z"/></svg>`,
    pulse: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4l3-7 4 14 3-7h6"/></svg>`,
    gamepad: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" x2="10" y1="12" y2="12"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="15" x2="15.01" y1="13" y2="13"/><line x1="18" x2="18.01" y1="11" y2="11"/><rect width="20" height="12" x="2" y="6" rx="2"/></svg>`,
    hypesquadBalance: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#45DDC0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 7v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V7l-8-4Z"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>`,
    hypesquadBravery: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9C84EF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 7v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V7l-8-4Z"/><path d="m9 12 3-3 3 3-3 3-3-3Z"/></svg>`,
    hypesquadBrilliance: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F47B67" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 7v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V7l-8-4Z"/><circle cx="12" cy="12" r="2.5"/></svg>`,
    activeDev: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`
  };

  const DISCORD_FLAGS = [
    { bit: 1 << 6, label: "HypeSquad Bravery", icon: ICONS.hypesquadBravery },
    { bit: 1 << 7, label: "HypeSquad Brilliance", icon: ICONS.hypesquadBrilliance },
    { bit: 1 << 8, label: "HypeSquad Balance", icon: ICONS.hypesquadBalance },
    { bit: 1 << 22, label: "Active Developer", icon: ICONS.activeDev }
  ];

  const STATUS_LABELS = {
    online: "En ligne",
    idle: "Inactif",
    dnd: "Ne pas déranger",
    offline: "Hors ligne"
  };

  /* Helpers */
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(message) {
    const region = $("toast-region");
    if (!region) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    region.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(successMsg);
    }
  }

  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
  }

  /* 1. Render Static Content from Config */
  function renderProfileBase() {
    $("top-discord-id").textContent = USER_ID;
    const zoneEl = $("top-zone");
    if (zoneEl) zoneEl.textContent = cfg.profile.timezoneLabel.toUpperCase();
    $("display-name").textContent = cfg.profile.displayName;
    $("discord-handle").textContent = `@${cfg.profile.username}`;
    $("profile-role").textContent = cfg.profile.role;
    $("profile-bio").textContent = cfg.profile.bio;
    $("fact-joined").textContent = cfg.profile.joinedDiscord;

    const projectsList = $("projects-list");
    $("projects-count").textContent = `${cfg.projects.length} entrées`;
    projectsList.innerHTML = cfg.projects
      .map((p) => {
        if (p.featured && p.stealth) {
          return `
            <div class="project-featured project-stealth">
              <span class="border-beam" aria-hidden="true"></span>
              <div class="project-top">
                <div class="project-title-wrap">
                  <span class="project-name">${escapeHtml(p.name)}</span>
                  <span class="project-pill">${escapeHtml(p.category)}</span>
                </div>
                <span class="stealth-lock" title="Accès privé">${ICONS.lock}</span>
              </div>
              <p class="project-desc">${escapeHtml(p.description)}</p>
              <div class="project-footer-meta">
                <span class="project-host">${escapeHtml(p.host)}</span>
                <div class="stack-tags">
                  ${p.stack.map((t) => `<span class="stack-tag">${escapeHtml(t)}</span>`).join("")}
                </div>
              </div>
            </div>
          `;
        }
        if (p.featured) {
          return `
            <a class="project-featured" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">
              <span class="border-beam" aria-hidden="true"></span>
              <div class="project-top">
                <div class="project-title-wrap">
                  <span class="project-name">${escapeHtml(p.name)}</span>
                  <span class="project-pill">${escapeHtml(p.category)}</span>
                </div>
                ${ICONS.arrowUpRight}
              </div>
              <p class="project-desc">${escapeHtml(p.description)}</p>
              <div class="project-footer-meta">
                <span class="project-host">${escapeHtml(p.host)}</span>
                <div class="stack-tags">
                  ${p.stack.map((t) => `<span class="stack-tag">${escapeHtml(t)}</span>`).join("")}
                </div>
              </div>
            </a>
          `;
        }
        return `
          <a class="project-row" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">
            <div class="project-row-main">
              <div class="project-row-title">
                <strong>${escapeHtml(p.name)}</strong>
                <span class="project-row-cat">${escapeHtml(p.category)}</span>
              </div>
              <span class="project-row-desc">${escapeHtml(p.description)}</span>
            </div>
            ${ICONS.arrowUpRight}
          </a>
        `;
      })
      .join("");

    const socialsList = $("socials-list");
    socialsList.innerHTML = cfg.socials
      .map((s) => {
        const iconSvg = ICONS[s.id] || ICONS.arrowUpRight;
        const actionIcon = s.copyPrimary ? ICONS.copy : ICONS.arrowUpRight;
        if (s.copyPrimary) {
          return `
            <li class="social-item">
              <button type="button" class="social-link" data-copy="${escapeHtml(s.copyValue)}" data-label="${escapeHtml(s.name)}">
                <span class="social-left">
                  <span class="social-icon">${iconSvg}</span>
                  <span class="social-text">
                    <span class="social-name">${escapeHtml(s.name)}</span>
                    <span class="social-handle">${escapeHtml(s.handle)}</span>
                  </span>
                </span>
                <span class="social-action">${escapeHtml(s.actionLabel)} ${actionIcon}</span>
              </button>
            </li>
          `;
        }
        return `
          <li class="social-item">
            <a class="social-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">
              <span class="social-left">
                <span class="social-icon">${iconSvg}</span>
                <span class="social-text">
                  <span class="social-name">${escapeHtml(s.name)}</span>
                  <span class="social-handle">${escapeHtml(s.handle)}</span>
                </span>
              </span>
              <span class="social-action">${escapeHtml(s.actionLabel)} ${actionIcon}</span>
            </a>
          </li>
        `;
      })
      .join("");

    socialsList.querySelectorAll("button[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-copy");
        const label = btn.getAttribute("data-label");
        copyText(val, `${label} copié : ${val}`);
      });
    });

    const interestsList = $("interests-list");
    interestsList.innerHTML = cfg.interests
      .map(
        (item) => `
          <div class="spec-row">
            <dt>${escapeHtml(item.domain)}</dt>
            <dd>
              <strong>${escapeHtml(item.title)}</strong>
              <span>${escapeHtml(item.detail)}</span>
            </dd>
          </div>
        `
      )
      .join("");

    const gamesList = $("games-list");
    $("games-count").textContent = `${cfg.games.length} titres`;
    gamesList.innerHTML = cfg.games
      .map(
        (g) => `
          <li class="game-row">
            <div class="game-main">
              <span class="game-name">${escapeHtml(g.name)}</span>
              <span class="game-genre">${escapeHtml(g.genre)}</span>
            </div>
            <span class="game-tag${g.primary ? " primary" : ""}">${escapeHtml(g.tag)}</span>
          </li>
        `
      )
      .join("");
  }

  /* 2. Real Live Paris Clock */
  function startClock() {
    const clockEl = $("live-clock");
    if (!clockEl) return;
    const fmt = new Intl.DateTimeFormat("fr-FR", {
      timeZone: cfg.profile.timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    const tick = () => {
      clockEl.textContent = fmt.format(new Date());
    };
    tick();
    setInterval(tick, 1000);
  }

  /* 3. View Counter (Cloud + Local Fallback) */
  function initViewCounter() {
    const el = $("view-counter");
    if (!el) return;

    const key = "youtusk_profile_views_v2";
    const sessionKey = "youtusk_profile_visited_v2";
    let count = parseInt(localStorage.getItem(key) || "0", 10);

    if (!sessionStorage.getItem(sessionKey)) {
      count += 1;
      localStorage.setItem(key, String(count));
      sessionStorage.setItem(sessionKey, "1");
    }

    if (count > 0) {
      el.textContent = count.toLocaleString("fr-FR");
    }

    fetch("https://api.counterapi.dev/v1/youtusk_guns_profile_real/views/up")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.count === "number") {
          const best = Math.max(data.count, count);
          el.textContent = best.toLocaleString("fr-FR");
          localStorage.setItem(key, String(best));
        }
      })
      .catch(() => {
        if (count === 0) el.textContent = "—";
      });
  }

  /* 4. Live Discord Presence via Lanyard */
  function resolveActivityImage(act) {
    const img = act?.assets?.large_image;
    if (!img) return null;
    if (img.startsWith("mp:external/")) {
      const idx = img.indexOf("/https/");
      if (idx !== -1) return `https://${img.slice(idx + 7)}`;
      return null;
    }
    if (img.startsWith("spotify:")) {
      return `https://i.scdn.co/image/${img.slice(8)}`;
    }
    if (act.application_id) {
      return `https://cdn.discordapp.com/app-assets/${act.application_id}/${img}.png`;
    }
    return null;
  }

  function applyLanyardData(data) {
    if (!data) return;
    latestLanyard = data;

    const telemetryEl = $("telemetry-json");
    if (telemetryEl) {
      telemetryEl.textContent = JSON.stringify(data, null, 2);
    }

    const user = data.discord_user;
    if (user) {
      const displayName = user.global_name || user.display_name || cfg.profile.displayName;
      $("display-name").textContent = displayName;
      $("discord-handle").textContent = `@${user.username || cfg.profile.username}`;

      if (user.avatar) {
        const ext = user.avatar.startsWith("a_") ? "gif" : "png";
        const avatarUrl = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=256`;
        const avatarImg = $("profile-avatar");
        if (avatarImg && avatarImg.dataset.synced !== avatarUrl) {
          avatarImg.dataset.synced = avatarUrl;
          avatarImg.onerror = () => {
            avatarImg.src = cfg.profile.fallbackAvatar;
          };
          avatarImg.src = avatarUrl;
        }
      }

      /* Verified Discord Guild Tag + Real Public Flags Badges */
      const badgesEl = $("discord-badges");
      if (badgesEl) {
        const parts = [];
        const guild = user.primary_guild;
        if (guild && guild.identity_enabled && guild.tag) {
          const badgeImg =
            guild.badge && guild.identity_guild_id
              ? `<img src="https://cdn.discordapp.com/clan-badges/${escapeHtml(guild.identity_guild_id)}/${escapeHtml(guild.badge)}.png?size=64" alt="" width="14" height="14">`
              : "";
          parts.push(
            `<span class="guild-tag-pill" title="Tag de guilde Discord : ${escapeHtml(guild.tag)}">${badgeImg}<span>${escapeHtml(guild.tag)}</span></span>`
          );
        }

        const flags = Number(user.public_flags || 0);
        for (const f of DISCORD_FLAGS) {
          if ((flags & f.bit) === f.bit) {
            parts.push(`<span class="flag-badge" title="${escapeHtml(f.label)}">${f.icon}</span>`);
          }
        }
        badgesEl.innerHTML = parts.join("");
      }
    }

    const status = data.discord_status || "offline";
    const statusLabel = STATUS_LABELS[status] || "Hors ligne";

    const avatarDot = $("avatar-status-dot");
    if (avatarDot) {
      avatarDot.className = `presence-indicator ${status}`;
      avatarDot.setAttribute("aria-label", `Discord : ${statusLabel}`);
    }

    const pip = $("presence-pip");
    if (pip) pip.className = `presence-pip ${status}`;
    const labelEl = $("presence-label");
    if (labelEl) labelEl.textContent = statusLabel;

    /* Active platforms */
    const devicesEl = $("presence-devices");
    if (devicesEl) {
      const devices = [];
      if (data.active_on_discord_desktop) devices.push("Desktop");
      if (data.active_on_discord_mobile) devices.push("Mobile");
      if (data.active_on_discord_web) devices.push("Web");
      devicesEl.innerHTML = devices
        .map((d) => `<span class="device-pill">${d}</span>`)
        .join("");
    }

    /* Custom Status */
    const customAct = (data.activities || []).find((a) => a.type === 4);
    const customEl = $("custom-status");
    if (customEl) {
      if (customAct && customAct.state) {
        const prefix = customAct.emoji?.name ? `${customAct.emoji.name} ` : "";
        customEl.textContent = `${prefix}${customAct.state}`;
        customEl.hidden = false;
      } else {
        customEl.hidden = true;
      }
    }

    /* Clear any running session / Spotify progress timer */
    if (activeTimerId) {
      clearInterval(activeTimerId);
      activeTimerId = null;
    }

    const thumbEl = $("activity-thumb");
    const titleEl = $("activity-title");
    const detailEl = $("activity-detail");
    const timerEl = $("activity-timer");
    const spotifyWrap = $("spotify-bar-wrap");
    const spotifyFill = $("spotify-fill");
    const spotifyElapsed = $("spotify-elapsed");
    const spotifyDuration = $("spotify-duration");

    spotifyWrap.hidden = true;
    timerEl.hidden = true;

    /* Priority 1: Live Spotify */
    if (data.listening_to_spotify && data.spotify) {
      const sp = data.spotify;
      titleEl.textContent = sp.song;
      detailEl.textContent = `${sp.artist} — ${sp.album}`;
      thumbEl.innerHTML = sp.album_art_url
        ? `<img src="${escapeHtml(sp.album_art_url)}" alt="Pochette ${escapeHtml(sp.album)}">`
        : ICONS.pulse;

      if (sp.timestamps?.start && sp.timestamps?.end) {
        const totalMs = Math.max(1000, sp.timestamps.end - sp.timestamps.start);
        spotifyWrap.hidden = false;
        spotifyDuration.textContent = formatDuration(totalMs);

        const updateSpotify = () => {
          const elapsed = Math.min(totalMs, Math.max(0, Date.now() - sp.timestamps.start));
          spotifyElapsed.textContent = formatDuration(elapsed);
          spotifyFill.style.width = `${(elapsed / totalMs) * 100}%`;
        };
        updateSpotify();
        activeTimerId = setInterval(updateSpotify, 1000);
      }
      return;
    }

    /* Priority 2: Active Game / App Rich Presence */
    const richAct = (data.activities || []).find((a) => a.type !== 4 && a.type !== 2);
    if (status !== "offline" && richAct) {
      titleEl.textContent = richAct.name || "Activité Discord";
      const subParts = [richAct.details, richAct.state].filter(Boolean);
      detailEl.textContent = subParts.length ? subParts.join(" · ") : "Session en cours";

      const art = resolveActivityImage(richAct);
      thumbEl.innerHTML = art
        ? `<img src="${escapeHtml(art)}" alt="${escapeHtml(richAct.name)}">`
        : ICONS.gamepad;

      if (richAct.timestamps?.start) {
        timerEl.hidden = false;
        const tick = () => {
          timerEl.textContent = formatDuration(Date.now() - richAct.timestamps.start);
        };
        tick();
        activeTimerId = setInterval(tick, 1000);
      }
      return;
    }

    /* Priority 3: Idle / Online without activity, or Offline */
    thumbEl.innerHTML = ICONS.pulse;
    if (status === "offline") {
      titleEl.textContent = "Actuellement hors ligne";
      detailEl.textContent = "Laisse un message sur @youtusk";
    } else {
      titleEl.textContent = "Disponible sur Discord";
      const via = data.active_on_discord_desktop
        ? "Connecté sur Desktop · aucune activité partagée"
        : data.active_on_discord_mobile
          ? "Connecté sur Mobile · aucune activité partagée"
          : "Connecté · aucune activité partagée";
      detailEl.textContent = via;
    }
  }

  async function fetchLanyardSnapshot(showFeedback = false) {
    const pingEl = $("top-ping");
    const wsDot = $("ws-dot");
    const start = performance.now();
    try {
      const res = await fetch(`${LANYARD_REST}?t=${Date.now()}`, { cache: "no-store" });
      const rtt = Math.max(1, Math.round(performance.now() - start));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      if (pingEl) pingEl.textContent = `${rtt} ms`;
      if (payload.success && payload.data) {
        applyLanyardData(payload.data);
        if (wsDot && !wsDot.classList.contains("connected")) {
          wsDot.classList.add("connected");
        }
        if (showFeedback) showToast(`Synchronisé (${rtt} ms)`);
      }
    } catch {
      if (pingEl) pingEl.textContent = "Hors réseau";
      if (wsDot) wsDot.className = "ws-dot warn";
      if (showFeedback) showToast("Impossible de joindre Lanyard");
    }
  }

  function connectLanyardSocket() {
    const wsDot = $("ws-dot");
    if (wsSocket && wsSocket.readyState === WebSocket.OPEN) return;

    try {
      wsSocket = new WebSocket(LANYARD_WS);

      wsSocket.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.op === 1 && msg.d?.heartbeat_interval) {
          clearInterval(wsHeartbeat);
          wsHeartbeat = setInterval(() => {
            if (wsSocket?.readyState === WebSocket.OPEN) {
              wsSocket.send(JSON.stringify({ op: 3 }));
            }
          }, msg.d.heartbeat_interval);

          wsSocket.send(
            JSON.stringify({
              op: 2,
              d: { subscribe_to_id: USER_ID }
            })
          );
          if (wsDot) wsDot.className = "ws-dot connected";
        } else if (msg.t === "INIT_STATE" || msg.t === "PRESENCE_UPDATE") {
          applyLanyardData(msg.d);
        }
      };

      wsSocket.onclose = () => {
        clearInterval(wsHeartbeat);
        if (wsDot) wsDot.className = "ws-dot warn";
        clearTimeout(wsReconnect);
        wsReconnect = setTimeout(connectLanyardSocket, 8000);
      };

      wsSocket.onerror = () => {
        wsSocket?.close();
      };
    } catch {
      if (wsDot) wsDot.className = "ws-dot warn";
    }
  }

  /* 4b. Sync Live Discord Banner & Official Badges (dcdn.dstn.to) */
  async function fetchDiscordProfileMeta() {
    try {
      const res = await fetch(DISCORD_PROFILE_API);
      if (!res.ok) return;
      const data = await res.json();

      const bannerHash = data?.user?.banner || data?.user_profile?.banner;
      if (bannerHash) {
        const ext = bannerHash.startsWith("a_") ? "gif" : "png";
        const bannerUrl = `https://cdn.discordapp.com/banners/${USER_ID}/${bannerHash}.${ext}?size=1024`;
        const bannerImg = $("profile-banner");
        if (bannerImg && bannerImg.dataset.synced !== bannerUrl) {
          bannerImg.dataset.synced = bannerUrl;
          bannerImg.onerror = () => {
            bannerImg.src = cfg.profile.fallbackBanner;
          };
          bannerImg.src = bannerUrl;
        }
      }

      const officialRow = $("official-badges-row");
      const badges = Array.isArray(data?.badges) ? data.badges : [];
      if (officialRow && badges.length > 0) {
        officialRow.innerHTML = badges
          .filter((b) => b && b.icon)
          .map((b) => {
            const desc = escapeHtml(b.description || b.id || "Badge Discord");
            const iconUrl = `https://cdn.discordapp.com/badge-icons/${escapeHtml(b.icon)}.png`;
            return `<span class="official-badge-item" title="${desc}"><img src="${iconUrl}" alt="${desc}" width="16" height="16" loading="lazy"></span>`;
          })
          .join("");
        officialRow.hidden = false;
        document.querySelectorAll("#discord-badges .flag-badge").forEach((el) => el.remove());
      }
    } catch {
      /* Fallback local banner & Lanyard flags remain active */
    }
  }

  /* 5. Command Palette & Interactive Bindings */
  function setupActionsAndDialog() {
    $("btn-copy-id")?.addEventListener("click", () => {
      copyText(USER_ID, `ID Discord copié : ${USER_ID}`);
    });

    const copyHandle = () => {
      const uname = latestLanyard?.discord_user?.username || cfg.profile.username;
      copyText(uname, `Pseudo Discord copié : @${uname}`);
    };
    $("btn-copy-handle")?.addEventListener("click", copyHandle);
    $("btn-hero-discord")?.addEventListener("click", copyHandle);

    $("btn-refresh-sync")?.addEventListener("click", () => {
      fetchLanyardSnapshot(true);
    });

    const dialog = $("cmd-dialog");
    const cmdList = $("cmd-list");
    const telemetryDetails = $("telemetry-details");

    const actions = [
      {
        label: "Copier le pseudo Discord",
        sub: `@${cfg.profile.username}`,
        run: copyHandle
      },
      {
        label: "Copier l'ID Discord",
        sub: USER_ID,
        run: () => copyText(USER_ID, `ID Discord copié : ${USER_ID}`)
      },
      {
        label: "Copier le Gamertag Xbox",
        sub: "youtuskYT",
        run: () => copyText("youtuskYT", "Xbox copié : youtuskYT")
      },
      {
        label: "Ouvrir GitHub",
        sub: "github.com/Youtusk",
        run: () => window.open("https://github.com/Youtusk", "_blank", "noopener,noreferrer")
      },
      {
        label: "Ouvrir YouTube",
        sub: "youtube.com/@youtusk",
        run: () => window.open("https://www.youtube.com/@youtusk", "_blank", "noopener,noreferrer")
      },
      {
        label: "Actualiser le statut Discord",
        sub: "Lanyard API",
        run: () => fetchLanyardSnapshot(true)
      }
    ];

    cmdList.innerHTML = actions
      .map(
        (a, idx) => `
          <button type="button" class="cmd-item" role="menuitem" data-cmd-idx="${idx}">
            <span>${escapeHtml(a.label)}</span>
            <span class="cmd-item-sub">${escapeHtml(a.sub)}</span>
          </button>
        `
      )
      .join("");

    cmdList.querySelectorAll(".cmd-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-cmd-idx"));
        actions[idx]?.run();
        dialog?.close();
      });
    });

    const openDialog = (expandTelemetry = false) => {
      if (!dialog) return;
      if (telemetryDetails) telemetryDetails.open = expandTelemetry;
      if (!dialog.open) dialog.showModal();
    };

    $("btn-open-cmd")?.addEventListener("click", () => openDialog(false));
    $("btn-footer-telemetry")?.addEventListener("click", () => openDialog(true));
    $("btn-close-cmd")?.addEventListener("click", () => dialog?.close());

    dialog?.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });

    document.addEventListener("keydown", (e) => {
      const targetTag = e.target?.tagName;
      const isInput = targetTag === "INPUT" || targetTag === "TEXTAREA" || e.target?.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        dialog?.open ? dialog.close() : openDialog(false);
      } else if (!isInput && e.key.toLowerCase() === "k" && !dialog?.open) {
        e.preventDefault();
        openDialog(false);
      }
    });
  }

  /* Init */
  renderProfileBase();
  startClock();
  initViewCounter();
  setupActionsAndDialog();
  fetchLanyardSnapshot(false);
  fetchDiscordProfileMeta();
  connectLanyardSocket();
  setInterval(() => fetchLanyardSnapshot(false), 30000);
})();

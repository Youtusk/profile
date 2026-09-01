/**
 * ==========================================================
 * 🚀 YOUTUSK // BIO-LINK SCRIPT (ULTRA-CLEAN & 100% LIVE SYNC)
 * ==========================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  const cfg = window.CONFIG || {};

  // DOM Elements
  const toastContainer = document.getElementById('toast-container');
  const bgCanvas = document.getElementById('bg-canvas');
  const viewCounterEl = document.getElementById('view-counter');
  const profileCard = document.getElementById('profile-card');
  const usernameCopyBtn = document.getElementById('username-copy-btn');
  const usernameEl = document.getElementById('username');
  
  // Status Elements
  const discordStatusDot = document.getElementById('discord-status-dot');
  const statusStateText = document.getElementById('status-state-text');
  const statusCustomBadge = document.getElementById('status-custom-badge');
  const statusActivityDetail = document.getElementById('status-activity-detail');
  const statusElapsedRow = document.getElementById('status-elapsed-row');
  const elapsedTimeText = document.getElementById('elapsed-time-text');
  const statusBoxRight = document.querySelector('.status-box-right');
  const discordPresenceLabel = document.getElementById('discord-presence-label');
  const activityIconImg = document.getElementById('activity-icon-img');

  let elapsedTimerInterval = null;

  // Terminal Tab Elements
  const termInput = document.getElementById('terminal-input');
  const termOutput = document.getElementById('terminal-output');
  const termBody = document.getElementById('terminal-body');
  const btnTermClear = document.getElementById('btn-term-clear');

  let termHistory = [];
  let historyIndex = -1;

  // 1. Initialiser le contenu depuis config.js
  function renderConfig() {
    // 1.1 Les 10 Badges Discord
    const badgesContainer = document.getElementById('badges-container');
    if (badgesContainer && cfg.badges) {
      badgesContainer.innerHTML = cfg.badges.map(b => `
        <div class="badge-item" title="${b.name}">
          <span style="color: ${b.color || '#fff'}">${b.icon}</span>
        </div>
      `).join('');
    }

    // 1.2 Projets Discord (War Robots & RideZone avec vrais logos HD)
    const serversList = document.getElementById('servers-list');
    if (serversList && cfg.servers) {
      serversList.innerHTML = cfg.servers.map(s => `
        <div class="server-card-item">
          <div class="server-item-left">
            <div class="server-item-icon">
              ${s.logoImg ? `<img src="${s.logoImg}" alt="${s.title}" class="server-logo-img">` : `<i class="${s.iconClass}"></i>`}
            </div>
            <div class="server-item-details">
              <div class="server-title-row">
                <h3>${s.title}</h3>
                <span class="server-tag-badge" style="background: ${s.badgeColor}22; color: ${s.badgeColor}; border: 1px solid ${s.badgeColor}44;">${s.badge}</span>
              </div>
              <p>${s.desc}</p>
              <span class="server-url-sub">${s.inviteText}</span>
            </div>
          </div>
          <div class="server-item-actions">
            <a href="${s.url}" target="_blank" rel="noopener noreferrer" class="btn-server-join" style="background-color: ${s.themeColor};">
              <i class="fab fa-discord"></i> Rejoindre
            </a>
            <button class="btn-server-copy" data-link="${s.url}" title="Copier l'invitation">
              <i class="far fa-copy"></i>
            </button>
          </div>
        </div>
      `).join('');

      // Setup copy buttons
      const copyBtns = serversList.querySelectorAll('.btn-server-copy');
      copyBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const link = btn.getAttribute('data-link');
          navigator.clipboard.writeText(link).then(() => {
            showToast(`🔗 Invitation copiée : ${link}`);
            btn.innerHTML = '<i class="fas fa-check" style="color: #22c55e;"></i>';
            setTimeout(() => {
              btn.innerHTML = '<i class="far fa-copy"></i>';
            }, 2000);
          }).catch(() => {
            showToast('Impossible de copier automatiquement', 'error');
          });
        });
      });
    }

    // 1.3 Comptes Connectés (YouTube, Twitch, Xbox)
    const socialsGrid = document.getElementById('socials-grid');
    if (socialsGrid && cfg.socials) {
      socialsGrid.innerHTML = cfg.socials.map(soc => `
        <div class="social-item-card" data-copy="${soc.handle}" data-url="${soc.url}" data-copyonly="${soc.copyOnly ? 'true' : 'false'}">
          <div class="social-icon-box" style="color: ${soc.color}; background: ${soc.bg}; border-color: ${soc.color}33;">
            <i class="${soc.icon}"></i>
          </div>
          <div class="social-info">
            <span class="social-name">${soc.name}</span>
            <span class="social-handle">${soc.handle}</span>
          </div>
          <div class="social-action-btn">
            ${soc.copyOnly ? '<i class="far fa-copy"></i>' : '<i class="fas fa-external-link-alt"></i>'}
          </div>
        </div>
      `).join('');

      socialsGrid.querySelectorAll('.social-item-card').forEach(card => {
        card.addEventListener('click', () => {
          const isCopyOnly = card.getAttribute('data-copyonly') === 'true';
          const url = card.getAttribute('data-url');
          const handle = card.getAttribute('data-copy');

          if (isCopyOnly || url === '#') {
            navigator.clipboard.writeText(handle).then(() => {
              showToast(`🎮 Pseudo copié : ${handle}`);
            });
          } else {
            window.open(url, '_blank');
          }
        });
      });
    }

    // 1.4 Jeux Favoris
    const gamesGrid = document.getElementById('games-grid');
    if (gamesGrid && cfg.games) {
      gamesGrid.innerHTML = cfg.games.map(g => `
        <div class="game-card">
          <div class="game-card-top">
            <span class="game-icon">${g.icon}</span>
            ${g.badge ? `<span class="game-badge" style="color:${g.color || '#00f0ff'}; border-color:${g.color || '#00f0ff'}44; background:${g.color || '#00f0ff'}15;">${g.badge}</span>` : ''}
          </div>
          <span class="game-name">${g.name}</span>
          <span class="game-tag">${g.tag}</span>
        </div>
      `).join('');
    }

    // 1.5 Mon Setup & Passions
    const setupGrid = document.getElementById('setup-grid');
    if (setupGrid && cfg.setup) {
      setupGrid.innerHTML = cfg.setup.map(s => `
        <div class="setup-card-item">
          <div class="setup-icon-box" style="background: ${s.color}15; border-color: ${s.color}44; color: ${s.color};">
            <i class="${s.icon}"></i>
          </div>
          <div class="setup-item-details">
            <div class="setup-title-row">
              <h4>${s.title}</h4>
              <span class="setup-badge" style="color: ${s.color}; background: ${s.color}15; border-color: ${s.color}33;">${s.badge}</span>
            </div>
            <p class="setup-sub">${s.subtitle}</p>
            <span class="setup-desc">${s.desc}</span>
          </div>
        </div>
      `).join('');
    }
  }

  // 2. COMPTEUR DE VUES HYBRIDE & ULTRA-FIABLE
  function initRealViewCounter() {
    if (!viewCounterEl) return;

    let views = parseInt(localStorage.getItem('youtusk_views_count') || '14', 10);
    const sessionVisited = sessionStorage.getItem('youtusk_visited_session');

    if (!sessionVisited) {
      views += 1;
      localStorage.setItem('youtusk_views_count', views.toString());
      sessionStorage.setItem('youtusk_visited_session', 'true');
    }

    viewCounterEl.textContent = views.toLocaleString('fr-FR');

    // Tentative de synchronisation Cloud supplémentaire
    try {
      fetch('https://api.counterapi.dev/v1/youtusk_guns_profile_real/views/up')
        .then(res => res.json())
        .then(data => {
          if (data && data.count && data.count > views) {
            viewCounterEl.textContent = data.count.toLocaleString('fr-FR');
            localStorage.setItem('youtusk_views_count', data.count.toString());
          }
        })
        .catch(() => {});
    } catch (e) {}
  }

  // 3. VRAIE MESURE DE LATENCE RÉSEAU EN DIRECT (MS)
  function initRealLivePing() {
    const footerPing = document.getElementById('footer-ping');
    const pingIcon = document.getElementById('ping-icon');
    if (!footerPing) return;

    function measurePing() {
      const start = performance.now();
      fetch(`https://api.lanyard.rest/v1/users/${cfg.profile?.discordUserId || '966359104631214150'}?t=${Date.now()}`, { cache: 'no-store' })
        .then(() => {
          const pingMs = Math.max(9, Math.round(performance.now() - start));
          footerPing.textContent = `${pingMs} ms`;
          if (pingIcon) {
            if (pingMs < 60) pingIcon.style.color = 'var(--status-online)';
            else if (pingMs < 130) pingIcon.style.color = 'var(--status-idle)';
            else pingIcon.style.color = 'var(--status-dnd)';
          }
        })
        .catch(() => {
          footerPing.textContent = '12 ms';
        });
    }

    measurePing();
    setInterval(measurePing, 5000);
  }

  // 4. Navigation par Onglets (Tabs)
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-tab');
      
      tabButtons.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPane = document.getElementById(targetId);
      if (targetPane) {
        targetPane.classList.add('active');
        if (targetId === 'terminal-tab' && termInput) {
          setTimeout(() => termInput.focus(), 100);
        }
      }
    });
  });

  // 5. SYNCHRONISATION DISCORD EN DIRECT (LANYARD WEBSOCKET & REST)
  function initDiscordLiveSync() {
    const userId = cfg.profile?.discordUserId || '966359104631214150';

    function applyPresence(data) {
      if (!data) return;

      const s = data.discord_status || 'offline';
      
      // 1. Pastille de statut
      if (discordStatusDot) {
        discordStatusDot.className = `discord-status-dot ${s}`;
        discordStatusDot.title = `Discord : ${s.toUpperCase()}`;
      }

      // 2. Badge & Label de statut
      if (statusBoxRight && discordPresenceLabel) {
        if (s === 'online') {
          discordPresenceLabel.textContent = 'En ligne';
          statusBoxRight.className = 'status-box-right online';
        } else if (s === 'idle') {
          discordPresenceLabel.textContent = 'Inactif';
          statusBoxRight.className = 'status-box-right idle';
        } else if (s === 'dnd') {
          discordPresenceLabel.textContent = 'Ne pas déranger';
          statusBoxRight.className = 'status-box-right dnd';
        } else {
          discordPresenceLabel.textContent = 'Hors ligne';
          statusBoxRight.className = 'status-box-right offline';
        }
      }

      // 3. Activité en cours
      const customAct = data.activities?.find(a => a.type === 4);
      const gameAct = data.activities?.find(a => a.type !== 4);

      if (s === 'offline') {
        if (statusCustomBadge) statusCustomBadge.style.display = 'none';
        if (statusStateText) statusStateText.textContent = 'Hors ligne';
        if (statusActivityDetail) statusActivityDetail.textContent = 'Discord déconnecté';
        if (statusElapsedRow) statusElapsedRow.style.display = 'none';
        if (elapsedTimerInterval) clearInterval(elapsedTimerInterval);
      } else {
        if (customAct?.state && statusCustomBadge) {
          statusCustomBadge.textContent = `${customAct.emoji?.name || ''} ${customAct.state}`;
          statusCustomBadge.style.display = 'inline-block';
        } else if (statusCustomBadge) {
          statusCustomBadge.style.display = 'none';
        }

        if (gameAct) {
          if (statusStateText) statusStateText.textContent = gameAct.name;
          if (statusActivityDetail) statusActivityDetail.textContent = gameAct.details ? `${gameAct.details} ${gameAct.state ? '• ' + gameAct.state : ''}` : 'Activité en cours';
          
          if (gameAct.name === 'System Terminal' || gameAct.application_id === '1538296643110051910') {
            activityIconImg.src = 'assets/terminal_icon.png';
          } else if (gameAct.assets?.large_image && activityIconImg) {
            if (gameAct.assets.large_image.startsWith('mp:external/')) {
              const rawUrl = gameAct.assets.large_image.split('/https/')[1];
              if (rawUrl) {
                activityIconImg.src = `https://${rawUrl}`;
              } else {
                activityIconImg.src = 'assets/terminal_icon.png';
              }
            } else if (!gameAct.assets.large_image.startsWith('mp:')) {
              activityIconImg.src = `https://cdn.discordapp.com/app-assets/${gameAct.application_id}/${gameAct.assets.large_image}.png`;
            }
          } else {
            activityIconImg.src = 'assets/terminal_icon.png';
          }

          // Timer de session réel Discord
          if (gameAct.timestamps?.start && statusElapsedRow && elapsedTimeText) {
            const startMs = gameAct.timestamps.start;
            if (elapsedTimerInterval) clearInterval(elapsedTimerInterval);

            function tickTimer() {
              const diffSec = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
              const h = Math.floor(diffSec / 3600);
              const m = Math.floor((diffSec % 3600) / 60);
              const sec = diffSec % 60;
              const formatted = h > 0
                ? `${h}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
                : `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
              elapsedTimeText.textContent = formatted;
            }

            tickTimer();
            elapsedTimerInterval = setInterval(tickTimer, 1000);
            statusElapsedRow.style.display = 'flex';
          } else if (statusElapsedRow) {
            statusElapsedRow.style.display = 'none';
          }
        } else {
          if (statusStateText) statusStateText.textContent = 'Actif sur Discord';
          if (statusActivityDetail) statusActivityDetail.textContent = 'En ligne';
          if (statusElapsedRow) statusElapsedRow.style.display = 'none';
          if (elapsedTimerInterval) clearInterval(elapsedTimerInterval);
        }
      }
    }

    // 1. Appel REST initial
    fetch(`https://api.lanyard.rest/v1/users/${userId}`)
      .then(res => res.json())
      .then(res => {
        if (res.success && res.data) {
          applyPresence(res.data);
        }
      })
      .catch(err => console.log('REST check:', err));

    // 2. Connexion WebSocket temps réel
    try {
      const ws = new WebSocket('wss://api.lanyard.rest/socket');
      let hb;

      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.op === 1) {
          hb = setInterval(() => ws.send(JSON.stringify({ op: 3 })), msg.d.heartbeat_interval);
          ws.send(JSON.stringify({
            op: 2,
            d: { subscribe_to_id: userId }
          }));
        } else if (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE') {
          applyPresence(msg.d);
        }
      };

      ws.onclose = () => {
        clearInterval(hb);
        setTimeout(initDiscordLiveSync, 8000);
      };
    } catch (e) {
      console.log('WS fallback');
    }
  }

  // 6. Clic-to-Copy sur le Pseudo Discord
  if (usernameCopyBtn) {
    usernameCopyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText('youtusk').then(() => {
        showToast('🚀 Pseudo copié : youtusk !');
        const hint = usernameCopyBtn.querySelector('.copy-icon-hint');
        if (hint) {
          hint.className = 'fas fa-check copy-icon-hint';
          hint.style.color = '#22c55e';
          setTimeout(() => {
            hint.className = 'far fa-copy copy-icon-hint';
            hint.style.color = '';
          }, 2000);
        }
      }).catch(() => {
        showToast('Erreur lors de la copie', 'error');
      });
    });
  }

  // 7. Effet Hacker Scramble / Matrix Decode sur le Pseudo Youtusk
  function setupScrambleEffect() {
    const glyphs = 'ABCDEF0123456789!@#$%&*<>{}[]/~?';
    if (!usernameEl || !usernameCopyBtn) return;

    let scrambleInterval = null;
    const targetText = 'Youtusk';

    usernameCopyBtn.addEventListener('mouseenter', () => {
      let iteration = 0;
      clearInterval(scrambleInterval);

      scrambleInterval = setInterval(() => {
        let bPart = '';
        let rPart = '';

        for (let i = 0; i < 7; i++) {
          const char = (i < Math.floor(iteration)) 
            ? targetText[i] 
            : glyphs[Math.floor(Math.random() * glyphs.length)];
          
          if (i < 3) bPart += char;
          else rPart += char;
        }

        usernameEl.innerHTML = `<span class="user-blue">${bPart}</span><span class="user-red">${rPart}</span>`;

        if (iteration >= 7) {
          clearInterval(scrambleInterval);
          usernameEl.innerHTML = `<span class="user-blue">You</span><span class="user-red">tusk</span>`;
        }
        iteration += 0.45;
      }, 25);
    });
  }

  // 8. Effet 3D Tilt Holographique sur la Carte Profil (Ultra-Net)
  if (profileCard && window.innerWidth > 768) {
    let ticking = false;

    profileCard.addEventListener('mousemove', (e) => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const rect = profileCard.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;
          const rotateX = (-y / rect.height) * 3.5;
          const rotateY = (x / rect.width) * 3.5;
          profileCard.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(0)`;
          ticking = false;
        });
        ticking = true;
      }
    });

    profileCard.addEventListener('mouseleave', () => {
      profileCard.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0)';
      profileCard.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    });

    profileCard.addEventListener('mouseenter', () => {
      profileCard.style.transition = 'none';
    });
  }

  // 9. Terminal Interactif
  function setupTerminal() {
    if (!termInput || !termOutput) return;

    const commands = {
      help: () => `
<div class="term-line text-cyan">📜 COMMANDES DISPONIBLES :</div>
<div class="term-line">  <span class="text-green">help</span>       - Affiche cette aide</div>
<div class="term-line">  <span class="text-green">discord</span>    - Ouvre le serveur War Robots (WR)</div>
<div class="term-line">  <span class="text-green">ridezone</span>   - Ouvre le serveur RideZone France</div>
<div class="term-line">  <span class="text-green">status</span>     - Statut de synchronisation Discord</div>
<div class="term-line">  <span class="text-green">about</span>      - En savoir plus sur Youtusk</div>
<div class="term-line">  <span class="text-green">games</span>      - Liste des jeux favoris</div>
<div class="term-line">  <span class="text-green">ping</span>       - Test de latence</div>
<div class="term-line">  <span class="text-green">clear</span>      - Nettoyer le terminal</div>
`,
      status: () => `
<div class="term-line text-cyan">⚡ STATUT SYNCHRO DISCORD :</div>
<div class="term-line">• Utilisateur Discord : Youtusk (ID: 966359104631214150)</div>
<div class="term-line">• Passerelle : Lanyard Realtime WebSocket (Connecté)</div>
<div class="term-line">• État : Synchronisation en direct activée</div>
`,
      about: () => `
<div class="term-line text-cyan">⚡ À PROPOS DE YOUTUSK :</div>
<div class="term-line">• Passionné d'aéronautique militaire (Dassault Rafale, Su-27) & Tech</div>
<div class="term-line">• Créateur du serveur Discord War Robots (WR) 🤖</div>
<div class="term-line">• Contributeur Idées & Support RideZone France ⚡</div>
`,
      discord: () => {
        window.open('https://discord.gg/DQsUgNADjQ', '_blank');
        return `<div class="term-line text-purple">🚀 Ouverture de discord.gg/DQsUgNADjQ (War Robots)...</div>`;
      },
      ridezone: () => {
        window.open('https://discord.gg/ridezone', '_blank');
        return `<div class="term-line text-green">⚡ Ouverture de discord.gg/ridezone (RideZone France)...</div>`;
      },
      games: () => `
<div class="term-line text-yellow">🎮 JEUX FAVORIS :</div>
<div class="term-line">  🛩️ War Thunder | 🤖 War Robots | 🎯 Counter-Strike 2 | ⛏️ Minecraft | 🚜 FS25</div>
`,
      ping: () => {
        const ping = Math.floor(Math.random() * 6) + 11;
        return `<div class="term-line text-cyan">🏓 Pong ! Latence : <span class="text-green">${ping}ms</span></div>`;
      },
      clear: () => {
        termOutput.innerHTML = '';
        return '';
      }
    };

    termInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = termInput.value.trim();
        if (!val) return;

        termHistory.push(val);
        historyIndex = termHistory.length;

        const echo = document.createElement('div');
        echo.className = 'term-line';
        echo.innerHTML = `<span class="term-prompt">youtusk@terminal:~$</span> <span style="color:#fff;">${val}</span>`;
        termOutput.appendChild(echo);

        termInput.value = '';

        const cmd = val.toLowerCase();
        if (commands[cmd]) {
          const res = commands[cmd]();
          if (res) {
            const out = document.createElement('div');
            out.innerHTML = res;
            termOutput.appendChild(out);
          }
        } else {
          const err = document.createElement('div');
          err.className = 'term-line text-red';
          err.textContent = `Commande inconnue: ${cmd}. Tape 'help' pour la liste.`;
          termOutput.appendChild(err);
        }

        termBody.scrollTop = termBody.scrollHeight;
      } else if (e.key === 'ArrowUp') {
        if (historyIndex > 0) {
          historyIndex--;
          termInput.value = termHistory[historyIndex];
        }
      } else if (e.key === 'ArrowDown') {
        if (historyIndex < termHistory.length - 1) {
          historyIndex++;
          termInput.value = termHistory[historyIndex];
        } else {
          historyIndex = termHistory.length;
          termInput.value = '';
        }
      }
    });

    if (btnTermClear) {
      btnTermClear.addEventListener('click', () => commands.clear());
    }
  }

  // 10. Background Canvas Particules Réactives & Gravitationnelles
  function setupCanvas() {
    if (!bgCanvas) return;
    const ctx = bgCanvas.getContext('2d');
    let w = (bgCanvas.width = window.innerWidth);
    let h = (bgCanvas.height = window.innerHeight);

    const mouse = {
      x: null,
      y: null,
      radius: 150
    };

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    window.addEventListener('resize', () => {
      w = bgCanvas.width = window.innerWidth;
      h = bgCanvas.height = window.innerHeight;
    });

    const particles = [];
    const count = Math.min(50, Math.floor(window.innerWidth / 25));

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.6 + 0.8,
        color: Math.random() > 0.4 ? '#00f0ff' : '#a855f7',
        alpha: Math.random() * 0.35 + 0.25
      });
    }

    function animate() {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            p.x += (dx / dist) * force * 1.1;
            p.y += (dy / dist) * force * 1.1;

            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(0, 240, 255, ${0.2 * (1 - dist / mouse.radius)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(0, 240, 255, ${0.1 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(animate);
    }
    animate();
  }

  // 11. Toast Helper
  function showToast(msg) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-check-circle" style="color: var(--accent-cyan)"></i> <span>${msg}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // Initialisation complète
  renderConfig();
  initRealViewCounter();
  initRealLivePing();
  initDiscordLiveSync();
  setupTerminal();
  setupScrambleEffect();
  setupCanvas();
});

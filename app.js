(function () {
  "use strict";
  const CFG = window.WEDDING_CONFIG;
  if (!CFG) return;

  // --- Utilities ---
  const $ = (id) => document.getElementById(id);
  let toastTimer = null;
  function showToast(msg) {
    const t = $("toast");
    $("toast-msg").textContent = msg;
    t.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-visible"), 3000);
  }

  // Soft celebratory chime via Web Audio (for diya lighting / scratch reveal / flower shower)
  let chimeCtx = null;
  function playChime(freq = 587.33) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!chimeCtx) chimeCtx = new AC();
      if (chimeCtx.state === "suspended") chimeCtx.resume();
      const now = chimeCtx.currentTime;
      const osc = chimeCtx.createOscillator();
      const gain = chimeCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.18);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(gain);
      gain.connect(chimeCtx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    } catch (_) {}
  }

  // --- Populate Static Content from config.js ---
  $("cover-shloka").innerHTML = `${CFG.couple.shlokaLine1}<br>${CFG.couple.shlokaLine2}`;
  $("cover-couple-names").innerHTML = `${CFG.couple.groomGujarati} <span>સંગે</span> ${CFG.couple.brideGujarati}`;
  $("cover-nimantrak").textContent = `${CFG.couple.nimantrak[0]} & ${CFG.couple.nimantrak[1]}`;

  const invRow = $("invocations-row");
  CFG.invocations.forEach((inv) => {
    const s = document.createElement("span");
    s.textContent = inv;
    invRow.appendChild(s);
  });

  $("mangalya-eyebrow").textContent = CFG.lagnaMangalya.titleEnglish;
  $("mangalya-title").textContent = CFG.lagnaMangalya.titleGujarati;
  $("groom-name").textContent = CFG.couple.groomGujarati;
  $("bride-name").textContent = CFG.couple.brideGujarati;
  $("mangalya-text").textContent = CFG.lagnaMangalya.text;

  $("revealed-date-guj").textContent = CFG.couple.weddingDateGujarati;
  $("revealed-date-eng").textContent = CFG.couple.weddingDateEnglish;
  $("revealed-samvat").textContent = CFG.couple.vikramSamvat;

  $("nivedan-title").textContent = `|| ${CFG.namraNivedan.titleGujarati} ||`;
  $("nivedan-text").textContent = CFG.namraNivedan.text;
  $("wa-reply-link").href = `https://wa.me/91${CFG.venue.contacts[0].raw}?text=${encodeURIComponent(CFG.namraNivedan.whatsappReplyText)}`;

  $("venue-title").textContent = `|| ${CFG.venue.titleGujarati} ||`;
  $("venue-address").textContent = CFG.venue.addressGujarati;
  $("maps-link").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CFG.venue.mapQuery)}`;

  const contactsRow = $("contacts-row");
  CFG.venue.contacts.forEach((c) => {
    const pill = document.createElement("div");
    pill.className = "contact-pill";
    pill.innerHTML = `
      <a href="tel:+91${c.raw}" style="display:inline-flex;align-items:center;gap:6px;">
        <img src="assets/icon-phone.png" alt="Call" class="ui-icon" />
        <span>${c.label}</span>
      </a>
      <span style="color:#C4963F;">|</span>
      <a href="https://wa.me/91${c.raw}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ${c.raw}">
        <img src="assets/icon-whatsapp.png" alt="WhatsApp" class="ui-icon-lg" />
      </a>
    `;
    contactsRow.appendChild(pill);
  });

  $("footer-names").textContent = `${CFG.couple.groomGujarati} ♥ ${CFG.couple.brideGujarati}`;
  $("footer-date").textContent = CFG.couple.weddingDateGujarati;

  // --- Audio Player (assets/Song.mp3) ---
  const audioEl = $("bg-music");
  audioEl.src = CFG.audioSrc || "assets/Song.mp3";
  let isMusicPlaying = false;

  function updateMusicUI(playing) {
    isMusicPlaying = playing;
    $("music-icon").src = playing ? "assets/icon-music-on.png" : "assets/icon-music-off.png";
    $("eq-bars").classList.toggle("is-playing", playing);
  }

  function startMusic(silentIfMissing = false) {
    audioEl.play().then(() => {
      updateMusicUI(true);
    }).catch(() => {
      updateMusicUI(false);
      if (!silentIfMissing) {
        showToast("સંગીત માટે assets/Song.mp3 ફાઈલ ઉમેરો");
      }
    });
  }

  $("music-toggle-btn").addEventListener("click", () => {
    if (isMusicPlaying) {
      audioEl.pause();
      updateMusicUI(false);
    } else {
      startMusic(false);
    }
  });

  // --- Petal Burst & Continuous Falling Petals (100% PNG assets) ---
  let petalsEnabled = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const petalLayer = $("petal-layer");

  function renderAmbientPetals() {
    petalLayer.innerHTML = "";
    if (!petalsEnabled) return;
    for (let i = 0; i < 16; i++) {
      const img = document.createElement("img");
      img.src = i % 3 === 0 ? "assets/petal-gold.png" : "assets/petal-rose.png";
      img.alt = "";
      img.className = "falling-petal";
      const size = 14 + (i % 4) * 5;
      img.style.width = `${size}px`;
      img.style.height = `${size}px`;
      img.style.left = `${(i * 6.3 + 2) % 96}%`;
      img.style.animationDuration = `${11 + (i % 5) * 2.4}s`;
      img.style.animationDelay = `${-(i * 1.4)}s`;
      petalLayer.appendChild(img);
    }
  }

  function spawnPetalBurst(originX, originY, count = 20) {
    const cx = originX ?? window.innerWidth / 2;
    const cy = originY ?? window.innerHeight / 2;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("img");
      p.src = i % 2 === 0 ? "assets/petal-rose.png" : "assets/petal-gold.png";
      p.alt = "";
      p.className = "burst-petal";
      const size = 16 + (i % 4) * 4;
      const angle = (i / count) * Math.PI * 2 + (Math.random() * 0.35);
      const dist = 120 + Math.random() * 190;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      p.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1400);
    }
  }

  $("petals-toggle-btn").addEventListener("click", () => {
    petalsEnabled = !petalsEnabled;
    renderAmbientPetals();
    showToast(petalsEnabled ? "પુષ્પ પાંદડીઓ ચાલુ થઈ" : "એનિમેશન ઓછું કર્યું");
  });

  // --- Interactive Pushpa Varsha (Flower Shower) ---
  let blessingCount = 0;
  function triggerPushpaVarsha(e) {
    blessingCount += 1;
    $("blessing-count").textContent = blessingCount;
    const x = e && e.clientX ? e.clientX : window.innerWidth / 2;
    const y = e && e.clientY ? e.clientY : window.innerHeight / 2;
    spawnPetalBurst(x, y, 22);
    playChime(659.25);
    if (blessingCount === 1 || blessingCount % 3 === 0) {
      showToast("પુષ્પ વર્ષા સાથે આપના શુભ આશીર્વાદ મળ્યા 🙏");
    }
  }
  $("shower-btn").addEventListener("click", triggerPushpaVarsha);
  $("couple-showcase").addEventListener("click", triggerPushpaVarsha);

  // --- 1. 3D Bi-Fold Kankotri Intro ---
  const introEl = $("intro-overlay");
  let introOpened = false;

  function openKankotri() {
    if (introOpened) return;
    introOpened = true;
    introEl.classList.add("is-breaking");
    playChime(523.25);
    startMusic(true); // Starts assets/Song.mp3 on user gesture
    setTimeout(() => {
      introEl.classList.add("is-unfolding");
      spawnPetalBurst(window.innerWidth / 2, window.innerHeight / 2, 24);
    }, 420);
    setTimeout(() => {
      introEl.classList.add("is-hidden");
      renderAmbientPetals();
    }, 1750);
  }

  $("wax-seal-btn").addEventListener("click", openKankotri);
  $("open-cta-btn").addEventListener("click", openKankotri);
  $("skip-intro-btn").addEventListener("click", () => {
    introOpened = true;
    introEl.classList.add("is-hidden");
    renderAmbientPetals();
  });

  // --- Interactive Brass Diya Lighting ---
  document.querySelectorAll(".diya-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lit = btn.classList.toggle("is-lit");
      btn.querySelector("img").src = lit ? "assets/icon-diya-on.png" : "assets/icon-diya-off.png";
      btn.querySelector("span").textContent = lit ? "શુભ દીપ ✨" : "દીપ પ્રગટાવો";
      if (lit) {
        playChime(783.99);
        const rect = btn.getBoundingClientRect();
        spawnPetalBurst(rect.left + rect.width / 2, rect.top + 20, 10);
        showToast("શુભ દીપ પ્રાગટ્ય થયું 🙏");
      }
    });
  });

  // --- Smooth Scroll & Mobile Nav ---
  const mobileNav = $("nav-mobile");
  $("menu-toggle").addEventListener("click", () => mobileNav.classList.toggle("is-open"));
  document.querySelectorAll("[data-scroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      mobileNav.classList.remove("is-open");
      const target = $(btn.getAttribute("data-scroll"));
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  });

  // --- 2. HTML5 Canvas Gold-Foil Scratch Card & Auto-Start Countdown ---
  const canvas = $("scratch-canvas");
  const ctx = canvas.getContext("2d");
  let isDrawing = false;
  let isRevealed = false;
  let countdownInterval = null;

  function initGoldFoil() {
    const w = canvas.width;
    const h = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#B5842D");
    grad.addColorStop(0.35, "#E9CC8B");
    grad.addColorStop(0.65, "#C4963F");
    grad.addColorStop(1, "#9E6F21");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255, 251, 242, 0.24)";
    for (let i = 0; i < 65; i++) {
      ctx.beginPath();
      ctx.arc((i * 47) % w, (i * 29) % h, (i % 3) + 1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#5A1322";
    ctx.font = 'bold 16px "Noto Serif Gujarati", serif';
    ctx.textAlign = "center";
    ctx.fillText("શુભ લગ્ન તારીખ જાણવા અહીં ઘસો", w / 2, h / 2 - 6);
    ctx.font = '600 12px "Cinzel", serif';
    ctx.fillText("SCRATCH GOLD FOIL TO REVEAL DATE", w / 2, h / 2 + 18);
  }
  initGoldFoil();

  function startCountdown() {
    const targetMs = new Date(CFG.couple.countdownTargetISO).getTime();
    function tick() {
      const diff = Math.max(0, targetMs - Date.now());
      $("cd-days").textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
      $("cd-hours").textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
      $("cd-minutes").textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
      $("cd-seconds").textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
    }
    tick();
    countdownInterval = setInterval(tick, 1000);
  }

  function revealWeddingDate() {
    if (isRevealed) return;
    isRevealed = true;
    canvas.classList.add("is-cleared");
    $("scratch-controls").style.display = "none";
    $("countdown-locked").style.display = "none";
    $("countdown-unlocked").classList.add("is-visible");
    startCountdown();
    playChime(698.46);
    const rect = canvas.getBoundingClientRect();
    spawnPetalBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
    showToast("શુભ લગ્ન તારીખ ખુલી ગઈ! કાઉન્ટડાઉન શરૂ થયું 🎉");
  }

  function scratchAt(clientX, clientY) {
    if (isRevealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();
  }

  function checkScratchPct() {
    if (isRevealed) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 16;
    const total = data.length / step;
    for (let i = 3; i < data.length; i += step) {
      if (data[i] === 0) cleared++;
    }
    const pct = Math.round((cleared / total) * 100);
    $("scratch-pct").textContent = pct > 0 ? `${pct}% scratched` : "";
    if (pct >= 35) revealWeddingDate();
  }

  canvas.addEventListener("pointerdown", (e) => { isDrawing = true; scratchAt(e.clientX, e.clientY); });
  canvas.addEventListener("pointermove", (e) => { if (isDrawing) scratchAt(e.clientX, e.clientY); });
  const endScratch = () => { if (!isDrawing) return; isDrawing = false; checkScratchPct(); };
  canvas.addEventListener("pointerup", endScratch);
  canvas.addEventListener("pointerleave", endScratch);
  $("quick-reveal-btn").addEventListener("click", revealWeddingDate);

  // --- 3. Interactive 7 Mangalik Avsaro + Day Filter + Modal + .ICS Download ---
  let currentEvent = null;
  const eventsGrid = $("events-grid");

  function renderEvents(dayFilter = "all") {
    eventsGrid.innerHTML = "";
    CFG.events.forEach((ev, idx) => {
      if (dayFilter !== "all" && ev.dayKey !== dayFilter) return;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "event-arch-card";
      card.innerHTML = `
        <span class="event-num">${idx + 1}</span>
        <div class="event-art-wrap"><img src="${ev.image}" alt="${ev.titleEnglish}" loading="lazy" /></div>
        <h3 class="event-title-guj">|| ${ev.titleGujarati} ||</h3>
        <p class="event-title-eng">${ev.titleEnglish}</p>
        <div class="event-meta">
          <div class="event-meta-date">${ev.date} (${ev.day})</div>
          <div class="event-meta-time">${ev.time}</div>
        </div>
      `;
      card.addEventListener("click", () => openEventModal(ev));
      eventsGrid.appendChild(card);
    });
  }
  renderEvents("all");

  $("event-filters").querySelectorAll(".pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $("event-filters").querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      renderEvents(btn.getAttribute("data-day"));
    });
  });

  function buildDailyReminderUrl(ev) {
    // Starts 5 days before the event and repeats EVERY DAY (6 times total: -5, -4, -3, -2, -1, and Event Day)
    const y = parseInt(ev.icsStart.slice(0, 4), 10);
    const m = parseInt(ev.icsStart.slice(4, 6), 10) - 1;
    const d = parseInt(ev.icsStart.slice(6, 8), 10);
    const timeStart = ev.icsStart.slice(9);
    const timeEnd = ev.icsEnd.slice(9);

    const startDate = new Date(Date.UTC(y, m, d - 5));
    const pad = (n) => String(n).padStart(2, "0");
    const startDayStr = `${startDate.getUTCFullYear()}${pad(startDate.getUTCMonth() + 1)}${pad(startDate.getUTCDate())}`;

    const datesParam = `${startDayStr}T${timeStart}/${startDayStr}T${timeEnd}`;
    const title = `${ev.titleGujarati} (${ev.titleEnglish}) — ${CFG.couple.groomGujarati} ♥ ${CFG.couple.brideGujarati}`;
    const details = [
      `પટેલ પરિવાર શુભ લગ્ન રિમાઇન્ડર (૫ દિવસ પહેલાથી દરરોજ)`,
      `અવસર: ${ev.titleGujarati} (${ev.titleEnglish})`,
      `તારીખ: ${ev.date} (${ev.day})`,
      `સમય: ${ev.time}`,
      `વિગત: ${ev.note}`,
      `સ્થળ: ${CFG.venue.addressGujarati}`
    ].join("\n");

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates: datesParam,
      details: details,
      location: CFG.venue.addressGujarati,
      ctz: "Asia/Kolkata",
      recur: "RRULE:FREQ=DAILY;COUNT=6"
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  // Wire main Wedding Day 5-day daily reminder button in unlocked Countdown
  const mainWeddingEvent = CFG.events[CFG.events.length - 1];
  const weddingRemLink = $("wedding-reminder-link");
  if (weddingRemLink && mainWeddingEvent) {
    weddingRemLink.href = buildDailyReminderUrl(mainWeddingEvent);
    weddingRemLink.addEventListener("click", () => {
      showToast("Google Calendar ખુલી રહ્યું છે — 'Save' દબાવી ૫ દિવસનું દૈનિક રિમાઇન્ડર સેટ કરો");
    });
  }

  const modal = $("event-modal");
  function openEventModal(ev) {
    currentEvent = ev;
    $("modal-art").src = ev.image;
    $("modal-art").alt = ev.titleEnglish;
    $("modal-title-eng").textContent = ev.titleEnglish;
    $("modal-title-guj").textContent = `|| ${ev.titleGujarati} ||`;
    $("modal-date").textContent = `${ev.date} • ${ev.day}`;
    $("modal-time").textContent = ev.time;
    $("modal-note").textContent = ev.note;
    $("modal-reminder-btn").href = buildDailyReminderUrl(ev);
    modal.classList.add("is-open");
  }
  function closeEventModal() { modal.classList.remove("is-open"); }

  $("modal-close-btn").addEventListener("click", closeEventModal);
  $("modal-done-btn").addEventListener("click", closeEventModal);
  $("modal-reminder-btn").addEventListener("click", () => {
    showToast("Google Calendar માં 'Save' દબાવી ૫ દિવસનું દૈનિક રિમાઇન્ડર સેટ કરો");
  });
  modal.addEventListener("click", (e) => { if (e.target === modal) closeEventModal(); });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") closeEventModal(); });

  // --- 4. Interactive Sneh Bandhan Family Directory + Live Search ---
  let activeFamilyTab = "snehadhin";
  const familyContent = $("family-content");
  const searchWrap = $("family-search-wrap");
  const searchInput = $("family-search-input");

  function renderFamily() {
    const q = searchInput.value.trim().toLowerCase();
    searchWrap.style.display = (activeFamilyTab === "snehadhin" || activeFamilyTab === "darshanabhilashi") ? "block" : "none";

    if (activeFamilyTab === "nimantrak") {
      familyContent.innerHTML = `
        <div style="text-align:center; padding:12px 0;">
          <p style="font-size:14px; color:#1B4D3E; margin-bottom:10px;">-: નિમંત્રક :-</p>
          ${CFG.family.nimantrak.map((n) => `<p style="font-size:1.3rem; font-weight:700; color:#6E192B; margin:6px 0;">${n}</p>`).join("")}
        </div>
      `;
    } else if (activeFamilyTab === "tahuko") {
      const t = CFG.family.mithoTahuko;
      familyContent.innerHTML = `
        <div class="tahuko-card">
          <p style="font-size:1.1rem; color:#1B4D3E; font-weight:700;">|| મીઠો ટહુકો ||</p>
          <div class="tahuko-poem">${t.poemLines.map((l) => `<p>${l}</p>`).join("")}</div>
          <p style="font-weight:700; color:#6E192B; font-size:16px;">${t.inviteLine}</p>
          <p style="color:#1B4D3E; font-weight:600; margin-top:8px; font-size:14.5px;">${t.kidsNames}</p>
        </div>
      `;
    } else {
      const list = activeFamilyTab === "snehadhin" ? CFG.family.snehadhin : CFG.family.darshanabhilashi;
      const heading = activeFamilyTab === "snehadhin" ? "|| લિ. સ્નેહાધિન ||" : "|| લિ. દર્શનાભિલાષી ||";
      const filtered = q ? list.filter((n) => n.toLowerCase().includes(q)) : list;
      familyContent.innerHTML = `
        <p style="text-align:center; font-size:14px; color:#1B4D3E; margin-bottom:16px;">${heading}</p>
        ${filtered.length
          ? `<div class="family-grid">${filtered.map((n) => `<div class="family-chip">${n}</div>`).join("")}</div>`
          : `<p style="text-align:center; color:#6E192B; padding:16px;">કોઈ નામ મળ્યું નથી</p>`
        }
      `;
    }
  }
  renderFamily();

  $("family-tabs").querySelectorAll(".pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $("family-tabs").querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      activeFamilyTab = btn.getAttribute("data-tab");
      searchInput.value = "";
      renderFamily();
    });
  });
  searchInput.addEventListener("input", renderFamily);

  // --- Copy Address ---
  $("copy-address-btn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(CFG.venue.addressGujarati);
      showToast("લગ્નસ્થળનું સરનામું કોપી થયું");
    } catch (_) {
      showToast("કૃપા કરીને સરનામું મેન્યુઅલી કોપી કરો");
    }
  });

  // --- Scroll Reveal ---
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("in-view");
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
})();

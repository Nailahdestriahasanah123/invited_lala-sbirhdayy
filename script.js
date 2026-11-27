/* =========================================================
   Konfigurasi Undangan Lala — Silakan ubah sesuai kebutuhan
   ========================================================= */
const INVITE_CONFIG = {
  // Masukkan nomor WhatsApp Lala dengan kode negara (tanpa +, contoh: "6281234567890").
  // Jika masih kosong (""), tombol chat akan membuka WhatsApp dengan pesan siap kirim agar tamu tinggal pilih kontak Lala.
  whatsappNumber: "6289630537209",
  eventDateISO: "2026-12-03T19:00:00+07:00",
  venueName: "Lav Cafe Purwokerto",
  venueAddress: "Ruko Permata Hijau Raya, Jl. Dr. Angka / Jl. Permata Hijau VII, Bancarkembar, Purwokerto Utara, Kab. Banyumas",
  photoCandidates: ["foto-lala.jpg", "foto-lala.png", "foto-lala.jpeg", "assets/foto-lala.jpg"]
};

document.addEventListener("DOMContentLoaded", () => {
  initGuestName();
  initPhotoLoader();
  initCountdown();
  initCoverAndMusic();
  initRevealAnimations();
  initCardTiltAndFoil();
  initScrollProgress();
  initCalendarDownload();
  initRsvpButtons();
  initShareLink();
  initSparkleCanvas();
});

/* ---------- 1. Personalisasi Nama Tamu (?to=Nama) ---------- */
function initGuestName() {
  const params = new URLSearchParams(window.location.search);
  const guest = params.get("to") || params.get("nama");
  const rsvpInput = document.getElementById("rsvp-name-input");

  if (guest && guest.trim() && rsvpInput) {
    rsvpInput.value = guest.trim();
  }
}

/* ---------- 2. Foto Lala Loader + Fallback ---------- */
function initPhotoLoader() {
  const img = document.getElementById("lala-photo");
  const placeholder = document.getElementById("photo-placeholder");
  if (!img || !placeholder) return;

  let index = 0;

  const showPlaceholder = () => {
    img.classList.add("hidden");
    placeholder.classList.remove("hidden");
  };

  img.addEventListener("error", () => {
    index += 1;
    if (index < INVITE_CONFIG.photoCandidates.length) {
      img.src = INVITE_CONFIG.photoCandidates[index];
    } else {
      showPlaceholder();
    }
  });

  img.addEventListener("load", () => {
    img.classList.remove("hidden");
    placeholder.classList.add("hidden");
  });

  if (img.complete && img.naturalWidth === 0) {
    img.dispatchEvent(new Event("error"));
  }
}

/* ---------- 3. Countdown Timer dengan Animasi Tick ---------- */
function initCountdown() {
  const targetTime = new Date(INVITE_CONFIG.eventDateISO).getTime();
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minsEl = document.getElementById("cd-mins");
  const secsEl = document.getElementById("cd-secs");

  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  const setWithPop = (el, nextText) => {
    if (!el || el.textContent === nextText) return;
    el.textContent = nextText;
    el.classList.remove("tick-pop");
    void el.offsetWidth;
    el.classList.add("tick-pop");
  };

  const update = () => {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      setWithPop(daysEl, "00");
      setWithPop(hoursEl, "00");
      setWithPop(minsEl, "00");
      setWithPop(secsEl, "00");
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    setWithPop(daysEl, pad(days));
    setWithPop(hoursEl, pad(hours));
    setWithPop(minsEl, pad(mins));
    setWithPop(secsEl, pad(secs));
  };

  update();
  setInterval(update, 1000);
}

/* ---------- 4. Cover Double-Door Reveal & Music-Box Melody ---------- */
let burstConfettiFn = null;

function initCoverAndMusic() {
  const cover = document.getElementById("cover-overlay");
  const openBtn = document.getElementById("open-invite-btn");
  const main = document.getElementById("main-content");
  const musicBtn = document.getElementById("music-toggle");
  const musicLabel = musicBtn.querySelector(".music-label");

  const synth = createBirthdayMusicBox();
  let isPlaying = false;

  const setMusicUI = (playing) => {
    isPlaying = playing;
    musicBtn.classList.toggle("is-playing", playing);
    musicLabel.textContent = playing ? "Music On" : "Music Off";
  };

  openBtn.addEventListener("click", () => {
    cover.classList.add("is-opened");
    main.classList.remove("is-locked");
    main.setAttribute("aria-hidden", "false");
    musicBtn.classList.remove("hidden");

    if (typeof burstConfettiFn === "function") {
      burstConfettiFn(window.innerWidth / 2, window.innerHeight * 0.45, 70);
    }

    synth.start();
    setMusicUI(true);

    // Staggered hero entrance after velvet doors start parting
    const heroItems = document.querySelectorAll(".hero .reveal");
    heroItems.forEach((el, idx) => {
      setTimeout(() => el.classList.add("is-visible"), 260 + idx * 120);
    });
  });

  musicBtn.addEventListener("click", () => {
    if (isPlaying) {
      synth.stop();
      setMusicUI(false);
    } else {
      synth.start();
      setMusicUI(true);
    }
  });
}

/* Gentle Web Audio API music box playing "Happy Birthday" softly */
function createBirthdayMusicBox() {
  let ctx = null;
  let timerId = null;
  let noteIndex = 0;

  const melody = [
    [523.25, 0.35], [523.25, 0.25], [587.33, 0.55], [523.25, 0.55], [698.46, 0.55], [659.25, 0.95],
    [523.25, 0.35], [523.25, 0.25], [587.33, 0.55], [523.25, 0.55], [783.99, 0.55], [698.46, 0.95],
    [523.25, 0.35], [523.25, 0.25], [1046.5, 0.55], [880.0, 0.55], [698.46, 0.55], [659.25, 0.55], [587.33, 0.9],
    [932.33, 0.35], [932.33, 0.25], [880.0, 0.55], [698.46, 0.55], [783.99, 0.55], [698.46, 1.1]
  ];

  const playTone = (freq, duration) => {
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  };

  const scheduleNext = () => {
    const [freq, dur] = melody[noteIndex];
    playTone(freq, dur);
    noteIndex = (noteIndex + 1) % melody.length;
    const gapMs = Math.round(dur * 780) + (noteIndex === 0 ? 900 : 40);
    timerId = setTimeout(scheduleNext, gapMs);
  };

  return {
    start() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume();
      if (timerId) return;
      scheduleNext();
    },
    stop() {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
    }
  };
}

/* ---------- 5. Scroll Reveal Animations ---------- */
function initRevealAnimations() {
  const elements = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ---------- 6. Interactive 3D Tilt & Gold Foil Reflection ---------- */
function initCardTiltAndFoil() {
  const canHover = window.matchMedia && window.matchMedia("(hover: hover)").matches;
  if (!canHover) return;

  const cards = document.querySelectorAll("[data-tilt]");
  cards.forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = x / rect.width;
      const py = y / rect.height;

      const rotateY = (px - 0.5) * 6;
      const rotateX = (0.5 - py) * 6;

      card.style.setProperty("--shine-x", `${px * 100}%`);
      card.style.setProperty("--shine-y", `${py * 100}%`);
      card.style.setProperty("--foil-opacity", "1");
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--foil-opacity", "0");
      card.style.transform = "";
    });
  });
}

/* ---------- 7. Top Scroll Progress Line ---------- */
function initScrollProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;

  const updateBar = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
    bar.style.width = `${pct}%`;
  };

  window.addEventListener("scroll", updateBar, { passive: true });
  updateBar();
}

/* ---------- 8. Save to Calendar (.ics) ---------- */
function initCalendarDownload() {
  const btn = document.getElementById("save-calendar-btn");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Lala 18th Birthday//ID",
      "BEGIN:VEVENT",
      "UID:lala-18th-birthday-2026@lavcafe",
      "DTSTAMP:20261127T120000Z",
      "DTSTART:20261203T120000Z",
      "DTEND:20261203T150000Z",
      "SUMMARY:Lala's 18th Birthday Dinner Night",
      `LOCATION:${INVITE_CONFIG.venueName}, ${INVITE_CONFIG.venueAddress}`,
      "DESCRIPTION:Lala's 18th Birthday Dinner Night. Kode Busana: Cowok kemeja hitam, Cewek atasan hitam apa saja, bawahan bebas. If you can't make it, please let me know via chat.",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsLines], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Lala-18th-Birthday-Dinner-Night.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });
}

/* ---------- 9. RSVP WhatsApp Chat Buttons ---------- */
function initRsvpButtons() {
  const nameInput = document.getElementById("rsvp-name-input");
  const attendBtn = document.getElementById("btn-attend");
  const absentBtn = document.getElementById("btn-absent");

  const openWhatsApp = (statusType) => {
    const guestName = (nameInput?.value || "").trim() || "teman";
    const message =
      statusType === "attend"
        ? `Hai Lala, selamat ulang tahun ke-18! Aku ${guestName}, aku bisa hadir di acara dinner birthday kamu tanggal 3 Desember jam 19.00 WIB di Lav Cafe Purwokerto. See you!`
        : `Hai Lala, selamat ulang tahun ke-18! Maaf ya, aku ${guestName} belum bisa hadir di acara dinner birthday kamu tanggal 3 Desember di Lav Cafe Purwokerto.`;

    const cleanPhone = (INVITE_CONFIG.whatsappNumber || "").replace(/\D/g, "");
    const baseUrl = cleanPhone ? `https://wa.me/${cleanPhone}` : "https://wa.me/";
    const finalUrl = `${baseUrl}?text=${encodeURIComponent(message)}`;
    window.open(finalUrl, "_blank", "noopener,noreferrer");
  };

  attendBtn?.addEventListener("click", () => openWhatsApp("attend"));
  absentBtn?.addEventListener("click", () => openWhatsApp("absent"));
}

/* ---------- 10. Share Invitation Link ---------- */
function initShareLink() {
  const copyBtn = document.getElementById("copy-link-btn");
  const toast = document.getElementById("copy-toast");
  if (!copyBtn || !toast) return;

  copyBtn.addEventListener("click", async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.textContent = "Invitation link copied.";
    } catch {
      toast.textContent = "Copy the URL from your browser to share this invitation.";
    }
    setTimeout(() => {
      toast.textContent = "";
    }, 3500);
  });
}

/* ---------- 11. Champagne Gold Bokeh & Sparkle Canvas ---------- */
function initSparkleCanvas() {
  const canvas = document.getElementById("sparkle-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const goldPalette = ["#FFF1BF", "#E5BE53", "#D4AF37", "#F7E29C", "#FFFFFF"];

  // Soft bokeh orbs
  const bokehOrbs = Array.from({ length: 12 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 26 + 14,
    vy: -(Math.random() * 0.22 + 0.08),
    vx: (Math.random() - 0.5) * 0.16,
    alpha: Math.random() * 0.08 + 0.03,
    phase: Math.random() * Math.PI * 2
  }));

  // Fine drifting gold dust
  const ambient = Array.from({ length: 38 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.9 + 0.7,
    vy: -(Math.random() * 0.36 + 0.12),
    vx: (Math.random() - 0.5) * 0.24,
    alpha: Math.random() * 0.65 + 0.2,
    phase: Math.random() * Math.PI * 2,
    isStar: Math.random() > 0.78,
    color: goldPalette[Math.floor(Math.random() * goldPalette.length)]
  }));

  // Burst confetti particles
  const bursts = [];

  burstConfettiFn = (originX, originY, count = 40) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6.2 + 2.2;
      bursts.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        size: Math.random() * 4.8 + 2.6,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        alpha: 1,
        color: goldPalette[Math.floor(Math.random() * goldPalette.length)],
        isStar: Math.random() > 0.5
      });
    }
  };

  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest("iframe")) return;
    burstConfettiFn(e.clientX, e.clientY, 10);
  });

  function drawStar(cx, cy, radius, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
      ctx.lineTo(Math.cos(a + Math.PI / 4) * (radius * 0.34), Math.sin(a + Math.PI / 4) * (radius * 0.34));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Draw soft champagne bokeh
    for (const orb of bokehOrbs) {
      orb.x += orb.vx;
      orb.y += orb.vy;
      orb.phase += 0.015;

      if (orb.y < -orb.r * 2) {
        orb.y = height + orb.r * 2;
        orb.x = Math.random() * width;
      }

      const pulseAlpha = orb.alpha * (0.7 + 0.3 * Math.sin(orb.phase));
      const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
      grad.addColorStop(0, `rgba(255, 241, 191, ${pulseAlpha})`);
      grad.addColorStop(1, "rgba(229, 190, 83, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw ambient gold dust & twinkling glints
    for (const p of ambient) {
      p.x += p.vx;
      p.y += p.vy;
      p.phase += 0.032;

      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      const twinkle = 0.45 + 0.55 * Math.sin(p.phase);
      ctx.globalAlpha = p.alpha * twinkle;
      ctx.fillStyle = p.color;

      if (p.isStar) {
        drawStar(p.x, p.y, p.r * 2.4, p.phase * 0.2);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw burst confetti
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.14;
      b.vx *= 0.99;
      b.rot += b.vRot;
      b.alpha -= 0.015;

      if (b.alpha <= 0) {
        bursts.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = b.alpha;
      ctx.fillStyle = b.color;
      if (b.isStar) {
        drawStar(b.x, b.y, b.size, b.rot);
      } else {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size * 0.55);
        ctx.restore();
      }
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(animate);
  }

  animate();
}

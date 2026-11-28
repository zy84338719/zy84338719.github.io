(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  /* ── Theme: system default, manual override, persisted ── */
  const THEME_KEY = "murphyyi-theme";
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  const themeToggle = document.getElementById("theme-toggle");
  const applyThemeMeta = (theme) => {
    // Keep status-bar color in sync on iOS/Android
    const dark = theme
      ? theme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    const meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (meta) meta.setAttribute("content", dark ? "#0d1117" : "#f4f7f5");
  };

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme");
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const effective = current || (systemDark ? "dark" : "light");
      const next = effective === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
      applyThemeMeta(next);
    });
  }
  applyThemeMeta(savedTheme);

  /* ── Year ── */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ── Header elevation + scroll progress + back-to-top ── */
  const header = document.querySelector(".site-header");
  const progress = document.getElementById("scroll-progress");
  const backToTop = document.getElementById("back-to-top");

  const onScroll = () => {
    const y = window.scrollY;
    if (header) {
      header.style.boxShadow = y > 8 ? "0 10px 30px rgba(0,0,0,0.12)" : "none";
    }
    if (progress) {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      progress.style.width = max > 0 ? `${(y / max) * 100}%` : "0%";
    }
    if (backToTop) {
      backToTop.classList.toggle("is-show", y > 600);
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* ── Mobile menu ── */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  const closeMenu = () => {
    if (!mobileNav || !menuToggle) return;
    mobileNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "打开菜单");
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      menuToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    });

    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) closeMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ── Scroll reveal (staggered) ── */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if (prefersReduced) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const groups = new Map();
      revealEls.forEach((el) => {
        const parent = el.parentElement;
        if (!parent) return;
        const idx = groups.get(parent) || 0;
        el.style.setProperty("--reveal-delay", `${Math.min(idx * 70, 280)}ms`);
        groups.set(parent, idx + 1);
      });

      const io = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
      );
      revealEls.forEach((el) => io.observe(el));
    }
  }

  /* ── Animated stat counters ── */
  const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    if (prefersReduced) {
      el.textContent = String(target);
      return;
    }
    const duration = 1100;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCount(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => io.observe(el));
  }

  /* ── Typing effect on hero tagline ── */
  const typed = document.getElementById("typed-line");
  if (typed && !prefersReduced) {
    let words = [];
    try {
      words = JSON.parse(typed.dataset.words || "[]");
    } catch (_) {
      words = [];
    }

    if (words.length > 1) {
      let wordIdx = 0;
      let charIdx = words[0].length;
      let deleting = false;

      const tick = () => {
        const current = words[wordIdx];
        if (!deleting) {
          charIdx += 1;
          typed.textContent = current.slice(0, charIdx);
          if (charIdx >= current.length) {
            deleting = true;
            setTimeout(tick, 1700);
            return;
          }
          setTimeout(tick, 42);
        } else {
          charIdx -= 1;
          typed.textContent = current.slice(0, charIdx);
          if (charIdx <= 0) {
            deleting = false;
            wordIdx = (wordIdx + 1) % words.length;
            setTimeout(tick, 320);
            return;
          }
          setTimeout(tick, 24);
        }
      };

      setTimeout(tick, 1400);
    }
  }

  /* ── Card glow follows cursor + gentle 3D tilt ── */
  if (!prefersReduced && window.matchMedia("(hover: hover)").matches) {
    const cards = document.querySelectorAll(".org-card, .work-card, .community-card");
    cards.forEach((card) => {
      card.addEventListener(
        "pointermove",
        (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          card.style.setProperty("--mx", `${x}px`);
          card.style.setProperty("--my", `${y}px`);

          const rx = ((y / rect.height) - 0.5) * -5;
          const ry = ((x / rect.width) - 0.5) * 5;
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        },
        { passive: true }
      );

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ── Constellation particles (hero background) ── */
  const canvas = document.getElementById("constellation");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    let raf = 0;
    let mouse = { x: -9999, y: -9999 };
    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    const accent = () =>
      getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() ||
      "#41b883";

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * DPR;
      canvas.height = height * DPR;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      const count = Math.min(80, Math.floor((width * height) / 22000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const color = accent();

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.55;
        ctx.fill();
      }

      // Link nearby particles
      ctx.globalAlpha = 1;
      const linkDist = 128;
      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > linkDist * linkDist) continue;
          const alpha = (1 - Math.sqrt(d2) / linkDist) * 0.28;
          ctx.strokeStyle = color;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Mouse highlight
      if (mouse.x > -100) {
        for (const p of particles) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 220 * 220) continue;
          const alpha = (1 - Math.sqrt(d2) / 220) * 0.5;
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    resize();
    draw();

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener(
      "pointermove",
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      },
      { passive: true }
    );
    window.addEventListener(
      "pointerleave",
      () => {
        mouse.x = -9999;
        mouse.y = -9999;
      },
      { passive: true }
    );

    // Pause when tab hidden
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else {
        raf = requestAnimationFrame(draw);
      }
    });
  }
})();

(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Year
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Header elevation after scroll
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => {
      header.style.boxShadow =
        window.scrollY > 8 ? "0 10px 30px rgba(0,0,0,0.28)" : "none";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if (prefersReduced) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      // Stagger siblings inside the same grid/list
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

  // Animated stat counters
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

  // Typing effect on hero tagline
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

  // Card glow follows cursor
  if (!prefersReduced) {
    const glowCards = document.querySelectorAll(".org-card, .work-card");
    glowCards.forEach((card) => {
      card.addEventListener(
        "pointermove",
        (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
          card.style.setProperty("--my", `${e.clientY - rect.top}px`);
        },
        { passive: true }
      );
    });
  }
})();

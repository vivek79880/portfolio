(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const header = document.querySelector(".site-header");
  const progressBar = document.querySelector(".scroll-progress");

  let scrollTicking = false;
  const updateScrollUI = () => {
    scrollTicking = false;
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 40);

    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
  };

  updateScrollUI();
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );

  // Mobile menu
  const toggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
      mobileNav.hidden = open;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
        mobileNav.hidden = true;
      });
    });
  }

  // Hero subtle pointer parallax
  const hero = document.querySelector(".hero");
  const heroPlane = document.querySelector(".hero-plane");
  if (hero && heroPlane && finePointer && !reducedMotion) {
    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const commitParallax = () => {
      rafId = 0;
      heroPlane.style.setProperty("--px", `${targetX.toFixed(1)}px`);
      heroPlane.style.setProperty("--py", `${targetY.toFixed(1)}px`);
    };

    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetX = nx * 24;
      targetY = ny * 18;
      if (!rafId) rafId = window.requestAnimationFrame(commitParallax);
    });

    hero.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = window.requestAnimationFrame(commitParallax);
    });
  }

  // Subtle magnetic pull on CTA buttons
  if (finePointer && !reducedMotion) {
    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - 2).toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  // Impact metric counter animation
  const animateCounter = (el) => {
    if (reducedMotion || el.dataset.counted === "true") return;
    el.dataset.counted = "true";

    const duration = 950;
    const start = performance.now();
    const suffix = el.dataset.suffix || "";

    if (el.dataset.countRange) {
      const [low, high] = el.dataset.countRange.split("-").map(Number);
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const curLow = Math.round(low * eased);
        const curHigh = Math.round(high * eased);
        el.textContent = `${curLow}–${curHigh}${suffix}`;
        if (t < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
      return;
    }

    const target = Number(el.dataset.countTo);
    if (!Number.isFinite(target)) return;

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  };

  // Scroll reveal observer
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            if (entry.target.classList.contains("impact")) {
              entry.target.querySelectorAll(".impact-value").forEach(animateCounter);
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  // Active section indicator in header nav
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }
})();

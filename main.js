document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Terminal Boot Preloader (fast, non-blocking)
  const preloader = document.getElementById("preloader");
  const prePct = document.getElementById("preloader-pct");
  if (preloader && !reducedMotion) {
    let pct = 0;
    const step = setInterval(() => {
      pct = Math.min(100, pct + Math.floor(16 + Math.random() * 20));
      if (prePct) prePct.textContent = `[BOOT] INIT_GLOBE :: ${pct}%`;
      if (pct >= 100) {
        clearInterval(step);
        setTimeout(() => preloader.classList.add("done"), 130);
      }
    }, 50);
  } else if (preloader) {
    preloader.classList.add("done");
  }

  // 2. Right-edge Phosphor Scroll Rail + Liquid Glass Navbar Frost + Scroll-Spy + Horizontal Scrub
  const railFill = document.getElementById("scroll-rail-fill");
  const topbar = document.getElementById("glass-topbar");
  const topNavLinks = Array.from(document.querySelectorAll(".topbar-nav a[href^='#']"));
  const spySections = Array.from(document.querySelectorAll("main section[id]"));
  const watermarks = Array.from(document.querySelectorAll(".watermark[data-parallax]"));
  const hSection = document.querySelector(".hscroll-section");
  const hTrack = document.getElementById("hscroll-track");
  const capWm = document.getElementById("cap-watermark");
  const capPills = Array.from(document.querySelectorAll(".hscroll-pill"));

  const CAP_WATERMARKS = [
    'MANAGED<br /><span class="wm-green">SYSTEMS</span>',
    'CLOUD &amp;<br /><span class="wm-green">NETWORK</span>',
    'CYBER<br /><span class="wm-green">HARDENING</span>',
    'DMV FIELD<br /><span class="wm-green">HARDWARE</span>',
  ];
  let lastCapIdx = 0;

  function onScroll() {
    const sy = window.scrollY;
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (railFill) {
      railFill.style.height = `${Math.min(100, (sy / docH) * 100)}%`;
    }
    if (topbar) {
      topbar.classList.toggle("scrolled", sy > 24);
    }
    if (topNavLinks.length && spySections.length) {
      let currentId = "";
      for (const sec of spySections) {
        if (sec.getBoundingClientRect().top <= 160) currentId = sec.id;
      }
      topNavLinks.forEach((a) => {
        a.classList.toggle("active-link", a.getAttribute("href") === `#${currentId}`);
      });
    }

    if (!reducedMotion) {
      watermarks.forEach((el) => {
        const rate = parseFloat(el.dataset.parallax || "0.1");
        const rect = el.parentElement.getBoundingClientRect();
        const shift = rect.top * rate;
        el.style.transform = `translate3d(${shift.toFixed(1)}px, -50%, 0)`;
      });
    }

    if (hSection && hTrack && window.innerWidth > 1024) {
      const rect = hSection.getBoundingClientRect();
      const totalScrollable = Math.max(1, hSection.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / totalScrollable));
      const maxTranslate = Math.max(0, hTrack.scrollWidth - window.innerWidth + 120);
      hTrack.style.transform = `translate3d(${-(progress * maxTranslate).toFixed(1)}px, 0, 0)`;

      const idx = Math.min(3, Math.floor(progress * 3.99));
      if (idx !== lastCapIdx) {
        lastCapIdx = idx;
        if (capWm) capWm.innerHTML = CAP_WATERMARKS[idx];
        capPills.forEach((p, i) => p.classList.toggle("active", i === idx));
      }
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  capPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const idx = Number(pill.dataset.capIdx || 0);
      if (hSection && window.innerWidth > 1024) {
        const sectionTop = hSection.getBoundingClientRect().top + window.scrollY;
        const totalScrollable = Math.max(1, hSection.offsetHeight - window.innerHeight);
        const targetY = Math.max(0, sectionTop + (idx / 3) * totalScrollable + 2);
        window.scrollTo({ top: targetY, behavior: reducedMotion ? "auto" : "smooth" });
      } else {
        const panels = hSection?.querySelectorAll(".cap-panel");
        if (panels && panels[idx]) {
          const y = panels[idx].getBoundingClientRect().top + window.scrollY - 88;
          window.scrollTo({ top: Math.max(0, y), behavior: reducedMotion ? "auto" : "smooth" });
        }
      }
    });
  });

  // 3. Liquid Glass Menu Overlay & Unified Smooth Anchor Navigation
  const menuBtn = document.getElementById("menu-toggle");
  const menuCaption = document.getElementById("menu-caption");
  const navOverlay = document.getElementById("nav-overlay");
  let menuIsOpen = false;

  const setMenuOpen = (isOpen) => {
    menuIsOpen = Boolean(isOpen);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(menuIsOpen));
    if (navOverlay) {
      if (menuIsOpen) navOverlay.scrollTop = 0;
      navOverlay.classList.toggle("open", menuIsOpen);
      navOverlay.setAttribute("aria-hidden", String(!menuIsOpen));
    }
    if (menuCaption) menuCaption.textContent = menuIsOpen ? "CLOSE" : "MENU";
  };

  if (menuBtn && navOverlay) {
    navOverlay.setAttribute("aria-hidden", "true");
    menuBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      setMenuOpen(!menuIsOpen);
    });
    navOverlay.addEventListener("click", (e) => {
      if (e.target === navOverlay) setMenuOpen(false);
    });
    // Prevent background page scroll only when wheeling directly on the overlay backdrop
    navOverlay.addEventListener(
      "wheel",
      (e) => {
        if (menuIsOpen && e.target === navOverlay) e.preventDefault();
      },
      { passive: false }
    );
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menuIsOpen) setMenuOpen(false);
    });
  }

  // Smooth, repeatable anchor scroll for ALL in-page #links (Menu Overlay + Topbar + Hero CTAs)
  function scrollToHash(hash) {
    if (!hash || hash === "#") return false;
    if (hash === "#top") {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      if (history.replaceState) history.replaceState(null, "", "#top");
      return true;
    }
    const targetEl = document.querySelector(hash);
    if (!targetEl) return false;
    const offset = hash === "#capabilities" ? 0 : 76;
    const targetY = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - offset);
    window.scrollTo({ top: targetY, behavior: reducedMotion ? "auto" : "smooth" });
    if (history.replaceState) history.replaceState(null, "", hash);
    return true;
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      if (href === "#top" || document.querySelector(href)) {
        e.preventDefault();
        if (menuIsOpen) setMenuOpen(false);
        requestAnimationFrame(() => scrollToHash(href));
      }
    });
  });

  if (navOverlay) {
    navOverlay.querySelectorAll('a:not([href^="#"])').forEach((a) => {
      a.addEventListener("click", () => setMenuOpen(false));
    });
  }

  // 4. Rotating Terminal Command Ticker
  const ticker = document.getElementById("hero-ticker");
  if (ticker && !reducedMotion) {
    const labels = [
      "MANAGED_IT_SERVICES --NAICS=541513",
      "CLOUD_AND_NETWORK_ENG --NAICS=541512",
      "CYBER_HARDENING_CMMC_L1 --NAICS=541519",
      "DMV_CLEARED_FIELD_OPS --NAICS=811210",
    ];
    let i = 0;
    setInterval(() => {
      ticker.classList.add("fading");
      setTimeout(() => {
        i = (i + 1) % labels.length;
        ticker.textContent = labels[i];
        ticker.classList.remove("fading");
      }, 260);
    }, 3100);
  }

  // 5. Cyber Character-Scramble Hover Effect on Bracket Buttons
  if (!reducedMotion) {
    const glyphSet = "01abcdef#$%/_-=+";
    document.querySelectorAll(".scramble-btn .b-inner").forEach((el) => {
      const orig = el.textContent;
      let timer = null;
      el.parentElement.addEventListener("mouseenter", () => {
        let frame = 0;
        clearInterval(timer);
        timer = setInterval(() => {
          frame += 2;
          el.textContent = orig
            .split("")
            .map((ch, idx) => (idx < frame || ch === " " ? ch : glyphSet[Math.floor(Math.random() * glyphSet.length)]))
            .join("");
          if (frame >= orig.length) {
            el.textContent = orig;
            clearInterval(timer);
          }
        }, 20);
      });
      el.parentElement.addEventListener("mouseleave", () => {
        clearInterval(timer);
        el.textContent = orig;
      });
    });
  }

  // 6. Progressive Scroll Reveal
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length && !reducedMotion) {
    revealEls.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.96) el.classList.add("in-view");
    });
    document.documentElement.classList.add("js-anim");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "140px 0px 140px 0px" }
    );
    revealEls.forEach((el) => {
      if (!el.classList.contains("in-view")) io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  // 7. FAQ Accordion
  document.querySelectorAll(".faq-item").forEach((item) => {
    const btn = item.querySelector(".faq-q");
    const panel = item.querySelector(".faq-a");
    if (!btn || !panel) return;
    btn.addEventListener("click", () => {
      const opening = !item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".faq-q")?.setAttribute("aria-expanded", "false");
        const op = other.querySelector(".faq-a");
        if (op) op.style.maxHeight = "0px";
      });
      if (opening) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = `${panel.scrollHeight}px`;
      }
    });
  });

  // 8. Toast & One-Click Copy
  let toastEl = document.querySelector(".toast");
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    document.body.appendChild(toastEl);
  }
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(val);
        showToast(`[COPIED] ${val}`);
      } catch {
        showToast("Select text directly to copy");
      }
    });
  });

  // 9. Contact Form Handler
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", async (e) => {
      const action = form.getAttribute("action") || "";
      if (!action || action.includes("INSERT_FORM_ENDPOINT")) {
        e.preventDefault();
        const topic = form.querySelector("[name='topic']")?.value || "GovCon Inquiry";
        const name = form.querySelector("[name='name']")?.value || "";
        const msg = form.querySelector("[name='message']")?.value || "";
        const mailto = `mailto:contracts@bastiontechsolutions.com?subject=${encodeURIComponent(
          `[Bastion Inquiry] ${topic}`
        )}&body=${encodeURIComponent(`From: ${name}\n\n${msg}`)}`;
        status.innerHTML = `[READY] Direct dispatch &mdash; <a href="${mailto}">open pre-filled email to contracts@bastiontechsolutions.com</a> (1 business day SLA).`;
        showToast("[READY] contracts@bastiontechsolutions.com");
        return;
      }
      e.preventDefault();
      status.textContent = "[TX] Transmitting inquiry...";
      try {
        const res = await fetch(action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (res.ok) {
          form.reset();
          status.textContent = "[OK] Received — our contracting team responds within 1 business day.";
          showToast("[OK] Inquiry transmitted");
        } else {
          status.textContent = "[ERR] Submission error. Email contracts@bastiontechsolutions.com directly.";
        }
      } catch {
        status.textContent = "[ERR] Network error. Email contracts@bastiontechsolutions.com directly.";
      }
    });
  }
});

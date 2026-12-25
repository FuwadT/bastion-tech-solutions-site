document.addEventListener("DOMContentLoaded", () => {
  // Top scroll progress bar + sticky header glass elevation
  const progressBar = document.querySelector(".scroll-progress");
  const header = document.querySelector(".site-header");
  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }
    if (header) {
      header.classList.toggle("scrolled", scrollTop > 24);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile nav drawer
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav-list");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("open");
    });
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Progressive-enhancement Scroll-Reveal: elements already in viewport stay immediately visible;
  // only below-the-fold sections animate smoothly into view as the user scrolls.
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.98) {
        el.classList.add("in-view");
      }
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
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => {
      if (!el.classList.contains("in-view")) io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  // Subtle mouse-tracking spotlight on interactive cards
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // Toast helper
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

  // One-click Copy buttons (UEI, CAGE, NAICS, Emails)
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied: ${val}`);
      } catch {
        showToast("Copy unavailable — select text directly");
      }
    });
  });

  // Smooth cross-fading AI Agent Endpoint Previewer
  const previewBox = document.getElementById("agent-preview");
  const copyPreviewBtn = document.getElementById("copy-agent-preview");
  const tabButtons = document.querySelectorAll(".agent-tab-btn");
  let currentPreviewText = "";

  async function loadEndpoint(url, animate = true) {
    if (!previewBox) return;
    if (animate) previewBox.classList.add("fading");
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      currentPreviewText = text;
      setTimeout(() => {
        previewBox.textContent = text;
        previewBox.classList.remove("fading");
      }, animate ? 150 : 0);
    } catch {
      previewBox.textContent = `Open ${url} over HTTP(S) to inspect the live machine-readable endpoint.`;
      previewBox.classList.remove("fading");
    }
  }

  if (tabButtons.length && previewBox) {
    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        tabButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        loadEndpoint(btn.dataset.endpoint, true);
      });
    });
    loadEndpoint(tabButtons[0].dataset.endpoint, false);
  }

  if (copyPreviewBtn) {
    copyPreviewBtn.addEventListener("click", async () => {
      if (!currentPreviewText) return;
      try {
        await navigator.clipboard.writeText(currentPreviewText);
        showToast("Copied active endpoint payload to clipboard");
      } catch {
        showToast("Copy unavailable");
      }
    });
  }

  // Smooth Contact Form submission
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", async (e) => {
      const action = form.getAttribute("action") || "";
      if (!action || action.includes("INSERT_FORM_ENDPOINT")) {
        e.preventDefault();
        status.textContent =
          "Staging preview active — email contracts@bastiontechsolutions.com directly or attach a Formspree ID via publish_govcon_data.py.";
        showToast("Staging mode: email contracts@bastiontechsolutions.com");
        return;
      }
      e.preventDefault();
      status.textContent = "Submitting inquiry...";
      try {
        const res = await fetch(action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (res.ok) {
          form.reset();
          status.textContent = "Thank you — our capture leadership responds within 1 business day.";
          showToast("Inquiry submitted successfully");
        } else {
          status.textContent = "Submission error. Please email contracts@bastiontechsolutions.com directly.";
        }
      } catch {
        status.textContent = "Network error. Please email contracts@bastiontechsolutions.com directly.";
      }
    });
  }
});

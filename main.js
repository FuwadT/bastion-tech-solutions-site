document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Scroll progress bar + glass navbar elevation + Scroll-Spy active links
  const progressBar = document.querySelector(".scroll-progress");
  const header = document.querySelector(".site-header");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = Array.from(document.querySelectorAll(".nav-list a[href^='#']"));

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }
    if (header) {
      header.classList.toggle("scrolled", scrollTop > 24);
    }
    if (sections.length && navLinks.length) {
      let current = sections[0].id;
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= 160) current = sec.id;
      }
      navLinks.forEach((a) => {
        a.classList.toggle("active-link", a.getAttribute("href") === `#${current}`);
      });
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Mobile navigation drawer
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

  // 3. Progressive-enhancement Scroll-Reveal (above-the-fold stays crisp immediately)
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length && !reducedMotion) {
    revealEls.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.98) {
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
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );
    revealEls.forEach((el) => {
      if (!el.classList.contains("in-view")) io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  // 4. 3D Perspective Card Tilt + Mouse Spotlight Glow + Magnetic Buttons + Cyber Decode
  if (!reducedMotion) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        const rx = (y / rect.height - 0.5) * -7.5;
        const ry = (x / rect.width - 0.5) * 7.5;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-5px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });

    document.querySelectorAll(".btn-magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });

    const hud = document.getElementById("hud-decode");
    if (hud) {
      const target = hud.dataset.text || hud.textContent;
      const chars = "0123456789ABCDEF#/";
      let frame = 0;
      const timer = setInterval(() => {
        frame += 2;
        hud.textContent = target
          .split("")
          .map((ch, idx) => (idx < frame || ch === " " || ch === "•" ? ch : chars[Math.floor(Math.random() * chars.length)]))
          .join("");
        if (frame >= target.length) {
          hud.textContent = target;
          clearInterval(timer);
        }
      }, 22);
    }
  }

  // 5. Floating 3D Stage Telemetry Dock & Warp Triggers
  const stageLabel = document.getElementById("stage-hud-label");
  const stageDots = Array.from(document.querySelectorAll(".stage-dot"));
  window.addEventListener("bastion:stage-change", (e) => {
    const { index, label } = e.detail || {};
    if (stageLabel && label) stageLabel.textContent = label;
    stageDots.forEach((d, idx) => d.classList.toggle("active", idx === index));
  });

  stageDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const target = document.querySelector(dot.dataset.jump || "#top");
      window.dispatchEvent(new CustomEvent("bastion:warp"));
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  });

  const fireWarp = () => {
    window.dispatchEvent(new CustomEvent("bastion:warp"));
    showToast("3D Tactical Field Pulse triggered");
  };
  document.getElementById("hero-warp-btn")?.addEventListener("click", fireWarp);
  document.getElementById("hud-warp-btn")?.addEventListener("click", fireWarp);

  // 6. Interactive 3D Capability Hologram Explorer
  const SERVICE_DATA = {
    msp: {
      model: "MODEL // MSP TORUS-SHIELD",
      naics: "541513 (Primary MSP)",
      pscs: "DD01, DE01, DF01",
      sla: "15-min P1 Response / 24x7 Monitoring",
      rail: "FFP / T&M / GPC (<= $10K)",
      title: "Managed IT Operations & Zero-Trust Service Desk",
      summary:
        "Partner-led 24/7 endpoint monitoring, automated vulnerability patching, Tier 1–3 service desk augmentation, and identity hardening across Windows, Linux, and hybrid federal estates.",
      bullets: [
        "Automated patch compliance & CIS/STIG workstation baselining",
        "Remote & on-site National Capital Region (DC, MD, NoVA) support",
        "Asset inventory, software licensing, and continuous uptime reporting",
      ],
    },
    cloud: {
      model: "MODEL // CLOUD OCTA-CLUSTER",
      naics: "541512 (Systems Design)",
      pscs: "DA01, DC01, DH01, DG10",
      sla: "Infrastructure-as-Code & Zero-Downtime Cutovers",
      rail: "SAP RFQ / Prime Subcontract",
      title: "Cloud Architecture, DevSecOps & Network Engineering",
      summary:
        "Modern cloud migration, containerized workload orchestration (Docker/KVM/Kubernetes), Microsoft 365 / Azure / AWS administration, and resilient LAN/WAN/VPN design.",
      bullets: [
        "Hybrid cloud architecture with encrypted backups & tested DR runbooks",
        "Enterprise routing, switching, firewall segmentation, and Zero Trust VPN",
        "NIST SP 800-171 / FedRAMP-aligned enclave planning for regulated programs",
      ],
    },
    cyber: {
      model: "MODEL // ZERO-TRUST VAULT",
      naics: "541519 (Cyber & AI Ops)",
      pscs: "DJ01, DJ10, DA10",
      sla: "Continuous Vulnerability & OPSEC Discipline",
      rail: "Advisory FFP / Prime Cyber Surge",
      title: "Cybersecurity Hardening, CMMC Readiness & AI Automation",
      summary:
        "Practical endpoint detection & response (EDR), FAR 52.204-21 / CMMC Level 1 readiness, NIST SP 800-171 gap remediation, and secure Zero-CUI workflow automation.",
      bullets: [
        "17-control CMMC Level 1 audits, evidence packs, and SPRS readiness",
        "Custom Python/CLI operational automation with strict Human-in-the-Loop QA",
        "Zero-CUI AI data governance policies & Section 889 supply-chain audits",
      ],
    },
    hardware: {
      model: "MODEL // MODULAR BLADE RACK",
      naics: "811210 (Hardware & Field Ops)",
      pscs: "7B20, 7B22, 7A21",
      sla: "Same/Next-Day DMV Cleared Dispatch",
      rail: "Instant GPC Micro-Purchase (L2/L3)",
      title: "Cleared On-Site Hardware Refresh & COTS Fulfillment",
      summary:
        "Rapid workstation, server, network, and component refresh across Washington, D.C., Pentagon/DoD, Maryland, and Northern Virginia—fully vetted for Section 889 and TAA compliance.",
      bullets: [
        "Bulk workstation imaging, motherboard/component swaps, and lifecycle break-fix",
        "Authorized Tier-1 federal distributor sourcing (FOB Destination, Tax Exempt)",
        "Cleared founding personnel ready for sensitive DMV facilities via prime teaming",
      ],
    },
  };

  const expTabs = document.querySelectorAll(".exp-tab");
  const expBody = document.getElementById("explorer-body");
  const holoLabel = document.getElementById("holo-model-label");

  function renderExplorer(key, animate = true) {
    const item = SERVICE_DATA[key];
    if (!item || !expBody) return;
    if (animate) {
      expBody.classList.add("switching");
      window.dispatchEvent(new CustomEvent("bastion:service-change", { detail: { key } }));
    }
    if (holoLabel) holoLabel.textContent = item.model;
    setTimeout(() => {
      expBody.innerHTML = `
        <div>
          <span class="badge mono" style="margin-bottom:0.55rem;">NAICS ${item.naics}</span>
          <h3 style="margin:0.25rem 0 0.6rem; color:#FFFFFF; font-size:1.3rem;">${item.title}</h3>
          <p style="color:var(--ink-300); margin:0 0 0.9rem;">${item.summary}</p>
          <ul style="padding-left:1.15rem; margin:0; color:var(--ink-200); font-size:0.92rem;">
            ${item.bullets.map((b) => `<li style="margin-bottom:0.35rem;">${b}</li>`).join("")}
          </ul>
        </div>
        <div class="explorer-meta">
          <h4>Acquisition Telemetry</h4>
          <div><span>NAICS</span><strong class="mono">${item.naics}</strong></div>
          <div><span>Core PSCs</span><strong class="mono">${item.pscs}</strong></div>
          <div><span>Delivery SLA</span><strong>${item.sla}</strong></div>
          <div><span>Contract Rail</span><strong>${item.rail}</strong></div>
        </div>`;
      expBody.classList.remove("switching");
    }, animate ? 160 : 0);
  }
  if (expTabs.length && expBody) {
    expTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        expTabs.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderExplorer(btn.dataset.service, true);
      });
    });
    renderExplorer("msp", false);
  }

  // 7. Interactive 3D DMV Tactical Radar Hub Switcher
  const radarBtns = document.querySelectorAll(".radar-btn");
  const radarStatus = document.getElementById("radar-status");
  const RADAR_LABELS = {
    all: "NCR THEATER // ALL DMV HUBS ACTIVE",
    nova: "SPOTLIGHT // NORTHERN VIRGINIA & PENTAGON",
    dc: "SPOTLIGHT // WASHINGTON, D.C. FEDERAL CORE",
    md: "SPOTLIGHT // MARYLAND & FORT MEADE CORRIDOR",
  };
  radarBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.radar || "all";
      radarBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (radarStatus) radarStatus.textContent = RADAR_LABELS[key] || RADAR_LABELS.all;
      window.dispatchEvent(new CustomEvent("bastion:radar-focus", { detail: { key } }));
    });
  });

  // 8. Founder Cards -> Orbit 3D KMP Command Tetrahedron
  document.querySelectorAll(".founder-card").forEach((card) => {
    card.addEventListener("mouseenter", () => {
      const idx = Number(card.dataset.founder);
      window.dispatchEvent(new CustomEvent("bastion:focus-founder", { detail: { index: idx } }));
    });
    card.addEventListener("mouseleave", () => {
      window.dispatchEvent(new CustomEvent("bastion:focus-founder", { detail: { index: -1 } }));
    });
  });

  // 9. Toast Helper & One-Click Copy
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
        showToast(`Copied: ${val}`);
      } catch {
        showToast("Copy unavailable — select text directly");
      }
    });
  });

  // 10. Smooth Cross-Fading AI Agent Endpoint Previewer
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
      }, animate ? 160 : 0);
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
        showToast("Copied active agent endpoint payload");
      } catch {
        showToast("Copy unavailable");
      }
    });
  }

  // 11. Contact Form Handler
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
      status.textContent = "Transmitting inquiry...";
      try {
        const res = await fetch(action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (res.ok) {
          form.reset();
          status.textContent = "Thank you — our capture leadership responds within 1 business day.";
          showToast("Inquiry transmitted successfully");
        } else {
          status.textContent = "Submission error. Please email contracts@bastiontechsolutions.com directly.";
        }
      } catch {
        status.textContent = "Network error. Please email contracts@bastiontechsolutions.com directly.";
      }
    });
  }
});

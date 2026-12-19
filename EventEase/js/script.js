/* ==========================================================================
   EventEase – Shared Site JavaScript (script.js)
   --------------------------------------------------------------------------
   Features included across all pages:
     1. Light / Dark mode toggle (saved in localStorage)
     2. Responsive mobile navigation drawer
     3. Sticky header shadow + Back-to-Top button
     4. Smooth scroll reveal animations
     5. Reusable toast notification system (EventEase.showToast)
     6. Animated statistics counter (on Home page)
     7. Service detail modal (on Services page)
     8. Event gallery category filters + lightbox preview (on Gallery page)
     9. Contact form validation (on Contact page)
    10. Helper to format currency in Indian Rupees (INR)
   ========================================================================== */

(function () {
  "use strict";

  const THEME_KEY = "eventease-theme";

  /* ------------------------------------------------------------------------
     Utility: Format any number into Indian Rupee format (e.g., ₹1,25,000)
     ------------------------------------------------------------------------ */
  function formatINR(amount) {
    const safeAmount = Number.isFinite(Number(amount)) ? Math.round(Number(amount)) : 0;
    return "₹" + safeAmount.toLocaleString("en-IN");
  }

  /* ------------------------------------------------------------------------
     Utility: Reusable Toast Notification
     Usage: EventEase.showToast("Saved!", "success");
     Types: "success" | "error" | "info"
     ------------------------------------------------------------------------ */
  function showToast(message, type = "info", duration = 4200) {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }

    const icons = {
      success: "✓",
      error: "!",
      info: "✦",
    };

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-icon" aria-hidden="true">${icons[type] || icons.info}</span>
      <div>${message}</div>
      <button type="button" class="toast-close" aria-label="Close notification">&times;</button>
    `;

    const removeToast = () => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(24px)";
      toast.style.transition = "opacity 0.25s ease, transform 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    };

    toast.querySelector(".toast-close").addEventListener("click", removeToast);
    container.appendChild(toast);

    setTimeout(removeToast, duration);
  }

  /* ------------------------------------------------------------------------
     1. Theme Toggle (Light / Dark Mode saved in localStorage)
     ------------------------------------------------------------------------ */
  function initTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY) || "light";
    applyTheme(savedTheme);

    const toggleBtn = document.getElementById("themeToggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        localStorage.setItem(THEME_KEY, next);
        showToast(
          next === "dark" ? "Dark mode enabled." : "Light mode enabled.",
          "info",
          2200
        );
      });
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const toggleBtn = document.getElementById("themeToggle");
    if (toggleBtn) {
      toggleBtn.textContent = theme === "dark" ? "☀" : "☾";
      toggleBtn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
      toggleBtn.setAttribute(
        "title",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const backdrop = document.getElementById("navBackdrop");

    if (!menuToggle || !navLinks) return;

    const closeMenu = () => {
      menuToggle.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("open");
      if (backdrop) backdrop.classList.remove("show");
      document.body.classList.remove("no-scroll");
    };

    const toggleMenu = () => {
      const isOpen = navLinks.classList.contains("open");
      if (isOpen) {
        closeMenu();
      } else {
        menuToggle.classList.add("open");
        menuToggle.setAttribute("aria-expanded", "true");
        navLinks.classList.add("open");
        if (backdrop) backdrop.classList.add("show");
        document.body.classList.add("no-scroll");
      }
    };

    menuToggle.addEventListener("click", toggleMenu);
    if (backdrop) backdrop.addEventListener("click", closeMenu);

    // Close menu when clicking any link inside the drawer
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // Close drawer on Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* ------------------------------------------------------------------------
     3. Sticky Header Shadow & Back-to-Top Button
     ------------------------------------------------------------------------ */
  function initScrollUI() {
    const header = document.querySelector(".site-header");
    const backToTop = document.getElementById("backToTop");

    const onScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle("scrolled", scrollY > 16);
      if (backToTop) backToTop.classList.toggle("show", scrollY > 360);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (backToTop) {
      backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Animations (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (!elements.length) return;

    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. Animated Statistics Counter (Home Page)
     ------------------------------------------------------------------------ */
  function initStatsCounter() {
    const counters = document.querySelectorAll("[data-count-to]");
    if (!counters.length) return;

    const animateCounter = (el) => {
      const target = Number(el.dataset.countTo) || 0;
      const suffix = el.dataset.suffix || "";
      const duration = 1500;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);
        el.textContent = current.toLocaleString("en-IN") + suffix;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = target.toLocaleString("en-IN") + suffix;
        }
      }
      requestAnimationFrame(tick);
    };

    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCounter);
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((counter) => observer.observe(counter));
  }

  /* ------------------------------------------------------------------------
     6. Services Detail Modal (services.html)
     ------------------------------------------------------------------------ */
  const SERVICES_DATA = {
    wedding: {
      title: "Wedding Planning",
      category: "Signature Celebration",
      image: "images/service-wedding.jpg",
      price: "Starting at ₹2,50,000 (Demo)",
      description:
        "From intimate ceremonies to grand multi-day weddings, EventEase orchestrates every detail — floral mandap architecture, guest hospitality, sangeet staging, vendor management, and timeline precision.",
      features: [
        "Complete theme & decor styling",
        "Mandap & stage floral architecture",
        "Venue shortlisting & vendor coordination",
        "Bridal entry & sangeet production",
        "Guest RSVP & hospitality desk",
        "On-site planning team (8+ coordinators)",
      ],
      eventType: "Wedding",
    },
    birthday: {
      title: "Birthday Parties",
      category: "Milestone Celebrations",
      image: "images/service-birthday.jpg",
      price: "Starting at ₹45,000 (Demo)",
      description:
        "Make every milestone unforgettable with curated balloon installations, custom dessert tables, themed lighting, live music, and effortless entertainment for kids, teens, and adults.",
      features: [
        "Custom theme & backdrop styling",
        "Organic balloon & floral installations",
        "Designer cake & dessert bar setup",
        "DJ, anchor or live acoustic artist",
        "Return gift curation & table styling",
        "Candid photography coordination",
      ],
      eventType: "Birthday Party",
    },
    engagement: {
      title: "Engagement Ceremonies",
      category: "Romantic Gatherings",
      image: "images/service-engagement.jpg",
      price: "Starting at ₹95,000 (Demo)",
      description:
        "Celebrate your promise amidst soft blush blooms, glowing lanterns, warm fairy lights, and a bespoke ring ceremony stage designed to feel timeless and deeply personal.",
      features: [
        "Floral ring ceremony stage design",
        "Fairy light & lantern canopy styling",
        "Welcome signage & seating aesthetics",
        "Ambient music & emcee coordination",
        "Curated catering menu consultation",
        "Couple portrait corner setup",
      ],
      eventType: "Engagement Ceremony",
    },
    anniversary: {
      title: "Anniversary Celebrations",
      category: "Timeless Evenings",
      image: "images/service-anniversary.jpg",
      price: "Starting at ₹60,000 (Demo)",
      description:
        "Whether it's a candlelit dinner for two or a joyful 25th anniversary gala with family, we craft warm, nostalgic atmospheres filled with roses, golden glow, and thoughtful touches.",
      features: [
        "Candlelit dining & floral runners",
        "Memory wall & photo timeline display",
        "Live violin, sax or acoustic duo",
        "Custom menu cards & gold tableware",
        "Celebration cake & toast setup",
        "Seamless venue & guest coordination",
      ],
      eventType: "Anniversary Celebration",
    },
    corporate: {
      title: "Corporate Events",
      category: "Business & Galas",
      image: "images/service-corporate.jpg",
      price: "Starting at ₹1,40,000 (Demo)",
      description:
        "Impress clients, partners, and teams with sharp execution — from leadership summits and product launches to annual award galas and executive networking evenings.",
      features: [
        "Stage, LED backdrop & AV production",
        "Brand-aligned podium & signage design",
        "Registration desk & badge management",
        "Keynote lighting & sound engineering",
        "Executive catering & lounge seating",
        "Dedicated show caller & event manager",
      ],
      eventType: "Corporate Event",
    },
    babyshower: {
      title: "Baby Showers",
      category: "Joyful Milestones",
      image: "images/service-babyshower.jpg",
      price: "Starting at ₹50,000 (Demo)",
      description:
        "Welcome little ones in dreamy pastel style with soft blush and ivory arches, macaron towers, interactive guest games, keepsake corners, and serene floral styling.",
      features: [
        "Pastel floral & balloon arch styling",
        "Curated dessert & macaron display",
        "Mom-to-be throne & photo booth",
        "Interactive games & host coordination",
        "Personalized favor bags & stationery",
        "Family photography slot planning",
      ],
      eventType: "Baby Shower",
    },
  };

  function initServiceModal() {
    const modal = document.getElementById("serviceModal");
    if (!modal) return;

    const closeBtn = modal.querySelector(".modal-close");
    const openButtons = document.querySelectorAll("[data-service-id]");

    const closeModal = () => {
      modal.classList.remove("open");
      document.body.classList.remove("no-scroll");
    };

    openButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.serviceId;
        const service = SERVICES_DATA[key];
        if (!service) return;

        modal.querySelector("#modalServiceImg").src = service.image;
        modal.querySelector("#modalServiceImg").alt = service.title;
        modal.querySelector("#modalServiceCategory").textContent = service.category;
        modal.querySelector("#modalServiceTitle").textContent = service.title;
        modal.querySelector("#modalServiceDesc").textContent = service.description;
        modal.querySelector("#modalServicePrice").textContent = service.price;

        const featuresList = modal.querySelector("#modalServiceFeatures");
        featuresList.innerHTML = service.features.map((f) => `<li>${f}</li>`).join("");

        const bookLink = modal.querySelector("#modalServiceBookBtn");
        bookLink.href = `booking.html?event=${encodeURIComponent(service.eventType)}`;

        modal.classList.add("open");
        document.body.classList.add("no-scroll");
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("open")) closeModal();
    });
  }

  /* ------------------------------------------------------------------------
     7. Gallery Filters & Lightbox (gallery.html)
     ------------------------------------------------------------------------ */
  function initGallery() {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const galleryItems = document.querySelectorAll(".gallery-item");
    const lightbox = document.getElementById("galleryLightbox");

    if (!filterButtons.length && !galleryItems.length) return;

    // Category filter buttons
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const category = btn.dataset.filter;

        filterButtons.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");

        let visibleCount = 0;
        galleryItems.forEach((item) => {
          const matches = category === "all" || item.dataset.category === category;
          item.classList.toggle("hidden", !matches);
          if (matches) visibleCount++;
        });

        const countLabel = document.getElementById("galleryCount");
        if (countLabel) {
          countLabel.textContent = `Showing ${visibleCount} curated showcase${
            visibleCount === 1 ? "" : "s"
          }`;
        }
      });
    });

    // Lightbox popup when clicking any gallery image
    if (!lightbox) return;

    const closeBtn = lightbox.querySelector(".modal-close");
    const lbImg = lightbox.querySelector("#lightboxImg");
    const lbTitle = lightbox.querySelector("#lightboxTitle");
    const lbMeta = lightbox.querySelector("#lightboxMeta");

    const closeLightbox = () => {
      lightbox.classList.remove("open");
      document.body.classList.remove("no-scroll");
    };

    const openItem = (item) => {
      const img = item.querySelector("img");
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbTitle.textContent = item.dataset.title || img.alt;
      lbMeta.textContent = item.dataset.meta || "";
      lightbox.classList.add("open");
      document.body.classList.add("no-scroll");
    };

    galleryItems.forEach((item) => {
      item.addEventListener("click", () => openItem(item));
      item.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openItem(item);
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
    });
  }

  /* ------------------------------------------------------------------------
     8. Contact Form Validation & Local Inquiry Log (contact.html)
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    const setFieldState = (input, isValid, errorMsg) => {
      const errorEl = form.querySelector(`[data-error-for="${input.id}"]`);
      input.classList.toggle("is-invalid", !isValid);
      input.classList.toggle("is-valid", isValid);
      if (errorEl) {
        errorEl.textContent = errorMsg || "";
        errorEl.classList.toggle("show", !isValid);
      }
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = form.contactName;
      const email = form.contactEmail;
      const phone = form.contactPhone;
      const subject = form.contactSubject;
      const message = form.contactMessage;

      let valid = true;

      if (name.value.trim().length < 2) {
        setFieldState(name, false, "Please enter your full name (at least 2 characters).");
        valid = false;
      } else {
        setFieldState(name, true);
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRegex.test(email.value.trim())) {
        setFieldState(email, false, "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldState(email, true);
      }

      const digitsOnly = phone.value.replace(/\D/g, "");
      if (phone.value.trim() && digitsOnly.length < 10) {
        setFieldState(phone, false, "Enter at least 10 digits or leave blank.");
        valid = false;
      } else if (phone.value.trim()) {
        setFieldState(phone, true);
      } else {
        phone.classList.remove("is-invalid", "is-valid");
      }

      if (!subject.value.trim()) {
        setFieldState(subject, false, "Please choose or enter a subject.");
        valid = false;
      } else {
        setFieldState(subject, true);
      }

      if (message.value.trim().length < 10) {
        setFieldState(message, false, "Please share a message of at least 10 characters.");
        valid = false;
      } else {
        setFieldState(message, true);
      }

      if (!valid) {
        showToast("Please correct the highlighted fields and try again.", "error");
        return;
      }

      // Save demo contact message to localStorage so it persists for the demo
      const inquiries = JSON.parse(localStorage.getItem("eventease-inquiries") || "[]");
      inquiries.unshift({
        id: "INQ-" + Date.now().toString().slice(-6),
        name: name.value.trim(),
        email: email.value.trim(),
        phone: phone.value.trim(),
        subject: subject.value.trim(),
        message: message.value.trim(),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("eventease-inquiries", JSON.stringify(inquiries.slice(0, 20)));

      form.reset();
      form.querySelectorAll(".is-valid").forEach((el) => el.classList.remove("is-valid"));
      showToast(
        "Thank you! Your inquiry has been received (saved locally for demo).",
        "success",
        5000
      );
    });
  }

  /* ------------------------------------------------------------------------
     9. Dynamic Footer Year
     ------------------------------------------------------------------------ */
  function initFooterYear() {
    document.querySelectorAll("[data-year]").forEach((el) => {
      el.textContent = new Date().getFullYear();
    });
  }

  /* Expose helpful utilities globally for booking.js & calculator.js */
  window.EventEase = {
    formatINR,
    showToast,
  };

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileMenu();
    initScrollUI();
    initScrollReveal();
    initStatsCounter();
    initServiceModal();
    initGallery();
    initContactForm();
    initFooterYear();
  });
})();

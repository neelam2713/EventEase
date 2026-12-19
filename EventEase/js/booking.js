/* ==========================================================================
   EventEase – Event Booking System (booking.js)
   --------------------------------------------------------------------------
   Responsibilities:
     1. Pre-fill Event Type, Guests, Package & Estimate from URL query params
        or from localStorage (when coming from Packages / Services / Calculator).
     2. Restrict Event Date input to today or future dates (prevents past dates).
     3. Validate every required field, email format, phone number, guest count,
        and non-past event date with inline feedback.
     4. Generate a unique booking reference ID (e.g., EE-2026-48392).
     5. Save bookings persistently in localStorage.
     6. Show an elegant Booking Confirmation modal with full summary.
     7. Display & manage saved bookings right on the page (delete / clear demo).
   ========================================================================== */

(function () {
  "use strict";

  const BOOKINGS_KEY = "eventease-bookings";
  const ESTIMATE_KEY = "eventease-latest-estimate";

  // Demo base package pricing (INR) displayed alongside selections
  const PACKAGE_PRICES = {
    "Basic Package": 75000,
    "Premium Package": 185000,
    "Luxury Package": 395000,
  };

  /* Helper: Format YYYY-MM-DD for today in local timezone */
  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  /* Helper: Format ISO date string into readable date (e.g., 24 Dec 2026) */
  function formatReadableDate(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return dateObj.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  /* Helper: Generate a unique EventEase booking reference code */
  function generateBookingRef(existingBookings) {
    const year = new Date().getFullYear();
    let ref;
    let attempts = 0;
    do {
      const randomDigits = Math.floor(10000 + Math.random() * 90000);
      ref = `EE-${year}-${randomDigits}`;
      attempts++;
    } while (
      existingBookings.some((b) => b.reference === ref) &&
      attempts < 20
    );
    return ref;
  }

  /* Helper: Safely escape user text before inserting into HTML */
  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadBookings() {
    try {
      const raw = localStorage.getItem(BOOKINGS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveBookings(list) {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("bookingForm");
    if (!form) return;

    const dateInput = document.getElementById("eventDate");
    const eventTypeInput = document.getElementById("eventType");
    const guestsInput = document.getElementById("guestCount");
    const packageInput = document.getElementById("selectedPackage");
    const notesInput = document.getElementById("requirements");
    const estimateBanner = document.getElementById("estimateBanner");
    const estimateAmountEl = document.getElementById("estimateAmountText");
    const savedListContainer = document.getElementById("savedBookingsList");
    const clearAllBtn = document.getElementById("clearBookingsBtn");
    const confirmModal = document.getElementById("bookingConfirmModal");
    const closeConfirmBtn = document.getElementById("closeConfirmModal");
    const doneConfirmBtn = document.getElementById("doneConfirmBtn");

    const formatINR = window.EventEase.formatINR;

    // 1. Set minimum allowed date to today to prevent past dates
    const todayISO = getTodayISO();
    dateInput.setAttribute("min", todayISO);

    // 2. Pre-fill fields from URL params (Packages, Services, or Calculator)
    const params = new URLSearchParams(window.location.search);
    const paramEvent = params.get("event");
    const paramPackage = params.get("package");
    const paramGuests = params.get("guests");
    const paramEstimate = params.get("estimate");

    if (paramEvent) {
      const matchingOption = Array.from(eventTypeInput.options).find(
        (opt) => opt.value.toLowerCase() === paramEvent.toLowerCase()
      );
      if (matchingOption) eventTypeInput.value = matchingOption.value;
    }

    if (paramPackage) {
      const matchingPkg = Array.from(packageInput.options).find(
        (opt) => opt.value.toLowerCase() === paramPackage.toLowerCase()
      );
      if (matchingPkg) packageInput.value = matchingPkg.value;
    }

    if (paramGuests && Number(paramGuests) >= 10) {
      guestsInput.value = paramGuests;
    }

    if (paramEstimate && estimateBanner && estimateAmountEl) {
      estimateBanner.style.display = "flex";
      estimateAmountEl.textContent = formatINR(paramEstimate);
      if (!notesInput.value.trim()) {
        notesInput.value = `Calculated estimated budget: ${formatINR(
          paramEstimate
        )} (from EventEase Budget Calculator).`;
      }
    } else {
      // Check if an older estimate exists only when user navigated directly
      const storedEstimate = localStorage.getItem(ESTIMATE_KEY);
      if (storedEstimate && estimateBanner && estimateAmountEl && !paramPackage) {
        try {
          const parsed = JSON.parse(storedEstimate);
          if (parsed && parsed.grandTotal) {
            estimateBanner.style.display = "flex";
            estimateAmountEl.textContent = `${formatINR(parsed.grandTotal)} (${
              parsed.eventType
            }, ${parsed.guests} guests)`;
          }
        } catch {
          // Ignore malformed localStorage entry
        }
      }
    }

    // 3. Field validation helper
    function setFieldValidity(field, isValid, message) {
      const err = form.querySelector(`[data-error-for="${field.id}"]`);
      field.classList.toggle("is-invalid", !isValid);
      field.classList.toggle("is-valid", isValid);
      if (err) {
        err.textContent = message || "";
        err.classList.toggle("show", !isValid);
      }
      return isValid;
    }

    function validateForm() {
      const nameField = document.getElementById("customerName");
      const emailField = document.getElementById("customerEmail");
      const phoneField = document.getElementById("customerPhone");
      const locationField = document.getElementById("eventLocation");

      let allValid = true;

      // Customer Name
      const nameVal = nameField.value.trim();
      allValid =
        setFieldValidity(
          nameField,
          nameVal.length >= 2 && /^[a-zA-Z\s.'-]+$/.test(nameVal),
          "Please enter a valid full name (letters only, minimum 2 characters)."
        ) && allValid;

      // Email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      allValid =
        setFieldValidity(
          emailField,
          emailRegex.test(emailField.value.trim()),
          "Please enter a valid email address (e.g., name@example.com)."
        ) && allValid;

      // Phone Number (accepts 10-digit Indian mobile numbers with optional +91 / spaces / dashes)
      const digits = phoneField.value.replace(/\D/g, "");
      const validPhone =
        digits.length === 10 ||
        (digits.length === 12 && digits.startsWith("91"));
      allValid =
        setFieldValidity(
          phoneField,
          validPhone,
          "Please enter a valid 10-digit phone number (optional +91 prefix allowed)."
        ) && allValid;

      // Event Type
      allValid =
        setFieldValidity(
          eventTypeInput,
          eventTypeInput.value !== "",
          "Please select an event type."
        ) && allValid;

      // Event Date (must not be empty and must not be in the past)
      const selectedDate = dateInput.value;
      const isDateValid = selectedDate !== "" && selectedDate >= todayISO;
      allValid =
        setFieldValidity(
          dateInput,
          isDateValid,
          selectedDate === ""
            ? "Please choose your event date."
            : "Past event dates are not allowed. Please pick today or a future date."
        ) && allValid;

      // Number of Guests
      const guestsNum = Number(guestsInput.value);
      allValid =
        setFieldValidity(
          guestsInput,
          Number.isFinite(guestsNum) && guestsNum >= 10 && guestsNum <= 5000,
          "Please enter a guest count between 10 and 5,000."
        ) && allValid;

      // Event Location
      allValid =
        setFieldValidity(
          locationField,
          locationField.value.trim().length >= 3,
          "Please enter the event venue or city (minimum 3 characters)."
        ) && allValid;

      // Selected Package
      allValid =
        setFieldValidity(
          packageInput,
          packageInput.value !== "",
          "Please choose a package."
        ) && allValid;

      return allValid;
    }

    // 4. Render saved bookings list from localStorage
    function renderSavedBookings() {
      const bookings = loadBookings();

      if (clearAllBtn) {
        clearAllBtn.style.display = bookings.length > 0 ? "inline-flex" : "none";
      }

      if (!bookings.length) {
        savedListContainer.innerHTML = `
          <div class="empty-state">
            No bookings saved yet. Submit the form to see your booking stored persistently in localStorage.
          </div>
        `;
        return;
      }

      savedListContainer.innerHTML = bookings
        .map(
          (b) => `
          <div class="saved-booking-item">
            <div class="saved-booking-head">
              <span class="saved-booking-ref">${escapeHTML(b.reference)}</span>
              <span class="badge badge-gold">${escapeHTML(b.packageName)}</span>
            </div>
            <strong>${escapeHTML(b.eventType)} — ${escapeHTML(b.customerName)}</strong>
            <p>📅 ${escapeHTML(formatReadableDate(b.eventDate))} &nbsp;•&nbsp; 👥 ${escapeHTML(
            b.guests
          )} guests</p>
            <p>📍 ${escapeHTML(b.location)}</p>
            <div style="margin-top: 10px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 0.78rem; color: var(--text-muted);">Saved demo inquiry</span>
              <button
                type="button"
                class="btn-delete-booking"
                data-ref="${escapeHTML(b.reference)}"
                style="font-size: 0.78rem; font-weight: 600; color: var(--danger);"
              >
                Remove
              </button>
            </div>
          </div>
        `
        )
        .join("");

      savedListContainer.querySelectorAll(".btn-delete-booking").forEach((btn) => {
        btn.addEventListener("click", () => {
          const refToDelete = btn.dataset.ref;
          const updated = loadBookings().filter((item) => item.reference !== refToDelete);
          saveBookings(updated);
          renderSavedBookings();
          window.EventEase.showToast(`Removed booking ${refToDelete}.`, "info", 2600);
        });
      });
    }

    // 5. Show confirmation modal
    function showConfirmationModal(booking) {
      document.getElementById("confirmRefCode").textContent = booking.reference;
      document.getElementById("confirmSummary").innerHTML = `
        <div class="confirm-row"><span>Client Name</span><strong>${escapeHTML(booking.customerName)}</strong></div>
        <div class="confirm-row"><span>Event Type</span><strong>${escapeHTML(booking.eventType)}</strong></div>
        <div class="confirm-row"><span>Event Date</span><strong>${escapeHTML(formatReadableDate(booking.eventDate))}</strong></div>
        <div class="confirm-row"><span>Guests</span><strong>${escapeHTML(booking.guests)}</strong></div>
        <div class="confirm-row"><span>Location</span><strong>${escapeHTML(booking.location)}</strong></div>
        <div class="confirm-row"><span>Package</span><strong>${escapeHTML(booking.packageName)} (${formatINR(
          PACKAGE_PRICES[booking.packageName] || 0
        )} demo)</strong></div>
        <div class="confirm-row"><span>Contact</span><strong>${escapeHTML(booking.email)}</strong></div>
      `;
      confirmModal.classList.add("open");
      document.body.classList.add("no-scroll");
    }

    function hideConfirmationModal() {
      confirmModal.classList.remove("open");
      document.body.classList.remove("no-scroll");
    }

    if (closeConfirmBtn) closeConfirmBtn.addEventListener("click", hideConfirmationModal);
    if (doneConfirmBtn) doneConfirmBtn.addEventListener("click", hideConfirmationModal);
    if (confirmModal) {
      confirmModal.addEventListener("click", (event) => {
        if (event.target === confirmModal) hideConfirmationModal();
      });
    }
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && confirmModal && confirmModal.classList.contains("open")) {
        hideConfirmationModal();
      }
    });

    // Clear all saved demo bookings
    if (clearAllBtn) {
      clearAllBtn.addEventListener("click", () => {
        localStorage.removeItem(BOOKINGS_KEY);
        renderSavedBookings();
        window.EventEase.showToast("All saved demo bookings cleared.", "info", 2800);
      });
    }

    // 6. Form Submit Handler
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validateForm()) {
        window.EventEase.showToast(
          "Please fix the highlighted fields before submitting.",
          "error"
        );
        return;
      }

      const existingBookings = loadBookings();
      const newBooking = {
        reference: generateBookingRef(existingBookings),
        customerName: document.getElementById("customerName").value.trim(),
        email: document.getElementById("customerEmail").value.trim(),
        phone: document.getElementById("customerPhone").value.trim(),
        eventType: eventTypeInput.value,
        eventDate: dateInput.value,
        guests: Number(guestsInput.value),
        location: document.getElementById("eventLocation").value.trim(),
        packageName: packageInput.value,
        requirements: notesInput.value.trim(),
        createdAt: new Date().toISOString(),
      };

      existingBookings.unshift(newBooking);
      saveBookings(existingBookings);

      renderSavedBookings();
      showConfirmationModal(newBooking);
      window.EventEase.showToast(
        `Booking request ${newBooking.reference} saved successfully!`,
        "success",
        4800
      );

      form.reset();
      dateInput.setAttribute("min", todayISO);
      form.querySelectorAll(".is-valid").forEach((el) => el.classList.remove("is-valid"));
    });

    // Initial render of previously saved bookings
    renderSavedBookings();
  });
})();

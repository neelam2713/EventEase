/* ==========================================================================
   EventEase – Interactive Budget Calculator (calculator.js)
   --------------------------------------------------------------------------
   Dynamically calculates estimated event budget in Indian Rupees (INR)
   based on:
     - Event type (sets an indicative base planning & venue-prep fee)
     - Number of guests
     - Decoration budget
     - Catering budget (per guest)
     - Photography & videography budget
     - Other miscellaneous expenses
   Also saves the latest estimate to localStorage so the user can carry it
   straight into the Booking Form with one click.
   ========================================================================== */

(function () {
  "use strict";

  const ESTIMATE_KEY = "eventease-latest-estimate";

  // Indicative base event planning & production fee by event type (Demo INR)
  const BASE_FEES = {
    Wedding: 150000,
    "Engagement Ceremony": 60000,
    "Birthday Party": 25000,
    "Anniversary Celebration": 35000,
    "Corporate Event": 85000,
    "Baby Shower": 28000,
  };

  // Suggested catering cost per guest by event type (used when resetting/switching)
  const DEFAULT_CATERING_PER_GUEST = {
    Wedding: 1400,
    "Engagement Ceremony": 1100,
    "Birthday Party": 750,
    "Anniversary Celebration": 1000,
    "Corporate Event": 950,
    "Baby Shower": 700,
  };

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("budgetCalculatorForm");
    if (!form) return;

    const eventTypeEl = document.getElementById("calcEventType");
    const guestsEl = document.getElementById("calcGuests");
    const decorEl = document.getElementById("calcDecor");
    const cateringPerGuestEl = document.getElementById("calcCatering");
    const photoEl = document.getElementById("calcPhoto");
    const otherEl = document.getElementById("calcOther");

    // Live value badges beside sliders
    const guestsLabel = document.getElementById("calcGuestsVal");
    const decorLabel = document.getElementById("calcDecorVal");
    const cateringLabel = document.getElementById("calcCateringVal");
    const photoLabel = document.getElementById("calcPhotoVal");
    const otherLabel = document.getElementById("calcOtherVal");

    // Summary outputs
    const totalEl = document.getElementById("calcTotal");
    const perGuestEl = document.getElementById("calcPerGuest");
    const baseRowEl = document.getElementById("sumBase");
    const decorRowEl = document.getElementById("sumDecor");
    const cateringRowEl = document.getElementById("sumCatering");
    const photoRowEl = document.getElementById("sumPhoto");
    const otherRowEl = document.getElementById("sumOther");
    const cateringDetailEl = document.getElementById("sumCateringDetail");

    // Breakdown visual bars
    const barBase = document.getElementById("barBase");
    const barDecor = document.getElementById("barDecor");
    const barCatering = document.getElementById("barCatering");
    const barPhoto = document.getElementById("barPhoto");
    const barOther = document.getElementById("barOther");

    const resetBtn = document.getElementById("calcResetBtn");
    const applyBtn = document.getElementById("calcApplyBtn");

    const formatINR = window.EventEase.formatINR;

    function calculateBudget() {
      const eventType = eventTypeEl.value;
      const guests = Math.max(10, Number(guestsEl.value) || 10);
      const decor = Math.max(0, Number(decorEl.value) || 0);
      const cateringRate = Math.max(0, Number(cateringPerGuestEl.value) || 0);
      const photo = Math.max(0, Number(photoEl.value) || 0);
      const other = Math.max(0, Number(otherEl.value) || 0);

      const baseFee = BASE_FEES[eventType] || 30000;
      const cateringTotal = guests * cateringRate;
      const grandTotal = baseFee + decor + cateringTotal + photo + other;
      const costPerGuest = grandTotal / guests;

      // Update slider display tags
      guestsLabel.textContent = `${guests} guests`;
      decorLabel.textContent = formatINR(decor);
      cateringLabel.textContent = `${formatINR(cateringRate)} / guest`;
      photoLabel.textContent = formatINR(photo);
      otherLabel.textContent = formatINR(other);

      // Update summary card
      totalEl.textContent = formatINR(grandTotal);
      perGuestEl.textContent = `Approx. ${formatINR(costPerGuest)} per guest`;

      baseRowEl.textContent = formatINR(baseFee);
      decorRowEl.textContent = formatINR(decor);
      cateringRowEl.textContent = formatINR(cateringTotal);
      cateringDetailEl.textContent = `Catering (${guests} × ${formatINR(cateringRate)})`;
      photoRowEl.textContent = formatINR(photo);
      otherRowEl.textContent = formatINR(other);

      // Update proportional visual bar widths
      const safeTotal = grandTotal || 1;
      barBase.style.width = `${((baseFee / safeTotal) * 100).toFixed(1)}%`;
      barDecor.style.width = `${((decor / safeTotal) * 100).toFixed(1)}%`;
      barCatering.style.width = `${((cateringTotal / safeTotal) * 100).toFixed(1)}%`;
      barPhoto.style.width = `${((photo / safeTotal) * 100).toFixed(1)}%`;
      barOther.style.width = `${((other / safeTotal) * 100).toFixed(1)}%`;

      return {
        eventType,
        guests,
        baseFee,
        decor,
        cateringRate,
        cateringTotal,
        photo,
        other,
        grandTotal,
        savedAt: new Date().toISOString(),
      };
    }

    // Update catering suggestion gently when switching event type
    eventTypeEl.addEventListener("change", () => {
      const suggested = DEFAULT_CATERING_PER_GUEST[eventTypeEl.value];
      if (suggested) cateringPerGuestEl.value = suggested;
      calculateBudget();
    });

    // Listen to live input changes on all fields
    [guestsEl, decorEl, cateringPerGuestEl, photoEl, otherEl].forEach((input) => {
      input.addEventListener("input", calculateBudget);
    });

    // Reset button restores comfortable defaults
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        eventTypeEl.value = "Wedding";
        guestsEl.value = 150;
        decorEl.value = 75000;
        cateringPerGuestEl.value = 1400;
        photoEl.value = 45000;
        otherEl.value = 20000;
        calculateBudget();
        window.EventEase.showToast("Budget calculator reset to default values.", "info", 2400);
      });
    }

    // Pass calculated estimate into booking.html
    if (applyBtn) {
      applyBtn.addEventListener("click", () => {
        const estimate = calculateBudget();
        localStorage.setItem(ESTIMATE_KEY, JSON.stringify(estimate));

        // Recommend a matching package tier based on total estimate
        let suggestedPackage = "Basic Package";
        if (estimate.grandTotal >= 550000) {
          suggestedPackage = "Luxury Package";
        } else if (estimate.grandTotal >= 200000) {
          suggestedPackage = "Premium Package";
        }

        const params = new URLSearchParams({
          event: estimate.eventType,
          guests: String(estimate.guests),
          package: suggestedPackage,
          estimate: String(estimate.grandTotal),
        });
        window.location.href = `booking.html?${params.toString()}`;
      });
    }

    // Run initial calculation on page load
    calculateBudget();
  });
})();

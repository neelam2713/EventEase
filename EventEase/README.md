# EventEase – Smart Event Planning & Management

> **"Plan Your Moments. We Make Them Memorable."**

A modern, responsive, multi-page **Event Management Website** built as an **MCA Internship Project (Website Designing domain)** using pure **HTML5, CSS3, and Vanilla JavaScript** — with zero frameworks and full `localStorage` persistence.

---

## ✨ Features

- **Editorial Luxury Design**: Crafted in a cohesive palette of soft blush pink, warm cream/off-white, elegant gold, and dark charcoal with rounded cards, subtle shadows, smooth hover effects, and scroll-reveal animations.
- **Light & Dark Mode Toggle**: Persisted across pages and browser reloads using `localStorage` (`eventease-theme`).
- **Responsive Mobile Navigation**: Smooth slide-out drawer with backdrop overlay for tablets and phones.
- **7 Complete Multi-Page Screens**:
  1. **Home (`index.html`)** — Hero section, Featured Events, animated Statistics counter, Smart Planning preview, Customer Testimonials (demo), and CTA banner.
  2. **About Us (`about.html`)** — Brand story, Mission & Vision, Why Choose Us cards, and 4-step planning process.
  3. **Our Services (`services.html`)** — Six signature service cards (*Wedding Planning, Birthday Parties, Engagement Ceremonies, Anniversary Celebrations, Corporate Events, Baby Showers*) with an interactive **View Details modal** and direct booking pre-fill.
  4. **Event Gallery (`gallery.html`)** — Filterable showcase across *Weddings, Birthdays, Engagements,* and *Corporate Events* with hover overlays and full lightbox preview.
  5. **Packages & Budget Calculator (`packages.html`)** — Comparison of *Basic, Premium,* and *Luxury* packages (demo INR pricing) plus an interactive **INR Budget Calculator** with dynamic sliders, stacked cost distribution bar, and one-click transfer into the booking form.
  6. **Event Booking System (`booking.html`)** — Complete validated form (name, email, phone, event type, non-past date protection, guest count, location, package, notes), unique booking reference ID generator (`EE-YYYY-XXXXX`), confirmation modal, and persistent **Saved Bookings** list powered by `localStorage` (`eventease-bookings`).
  7. **Contact Us (`contact.html`)** — Validated contact form (saved locally for demo), clearly labeled demo contact details, social links, and an offline-friendly studio map placeholder.
- **Additional UX Polish**: Toast notifications, smooth scrolling, back-to-top button, inline form validation, and reduced-motion accessibility support.

---

## 📁 Project Structure

```text
EventEase/
├── index.html          # Home page
├── about.html          # About Us page
├── services.html       # Our Services page + detail modal
├── gallery.html        # Filterable Event Gallery + lightbox
├── packages.html       # Packages + Interactive Budget Calculator
├── booking.html        # Validated Booking System + localStorage list
├── contact.html        # Contact Form + demo studio info + map placeholder
├── css/
│   ├── style.css       # Design tokens, light/dark themes, all components
│   └── responsive.css  # Tablet, mobile drawer, and phone layouts
├── js/
│   ├── script.js       # Theme toggle, mobile nav, toast, modals, gallery, contact
│   ├── booking.js      # Booking validation, unique ID, localStorage persistence
│   └── calculator.js   # Live INR budget calculator & booking handoff
├── images/             # High-resolution local event photography assets
└── README.md           # Project documentation & run guide
```

---

## 🚀 How to Run the Project

No build tools, package managers, or backend servers are required.

1. **Direct Open (Fastest)**
   - Navigate to the `EventEase` folder.
   - Double-click `index.html` to open it in any modern browser (Chrome, Edge, Firefox, Safari).

2. **Recommended (VS Code Live Server / Local HTTP Server)**
   - Open the `EventEase` folder in **VS Code**, install the *Live Server* extension, right-click `index.html`, and click **Open with Live Server**.
   - Or run a quick local server with Python:
     ```bash
     cd EventEase
     python -m http.server 8000
     ```
     Then visit `http://localhost:8000`.

---

## 🧪 Demo Notes & Academic Disclaimer

- All **prices (INR)**, **statistics**, **customer testimonials**, **contact emails/phone numbers**, and **addresses** are clearly marked **demo content** created strictly for academic presentation.
- **No payment processing** is simulated or collected.
- All user bookings, contact inquiries, theme preferences, and calculator estimates are stored client-side in your browser's **`localStorage`**.

| Storage Key | Purpose |
| --- | --- |
| `eventease-theme` | Stores `"light"` or `"dark"` mode preference |
| `eventease-bookings` | Array of saved event booking records |
| `eventease-latest-estimate` | Most recent budget calculator result |
| `eventease-inquiries` | Saved contact form inquiries (demo log) |

---

## 🛠 Technologies Used

- **HTML5** (semantic markup, accessible ARIA labels, native validation attributes)
- **CSS3** (CSS custom properties/variables, Grid, Flexbox, animations, media queries)
- **JavaScript (ES6+)** (DOM manipulation, `IntersectionObserver`, `URLSearchParams`, `localStorage`)
- **Google Fonts** (*Playfair Display* & *Plus Jakarta Sans*, with system fallbacks)

---

*Built for MCA Internship Project Demonstration — EventEase © 2026.*

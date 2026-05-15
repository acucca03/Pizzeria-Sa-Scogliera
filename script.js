const menuButton = document.querySelector("#menuButton");
const navLinks = document.querySelector("#navLinks");
const siteHeader = document.querySelector("#siteHeader");
const year = document.querySelector("#year");

const revealElements = document.querySelectorAll("[data-reveal]");

const galleryButtons = document.querySelectorAll("[data-lightbox]");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightboxImage");
const lightboxClose = document.querySelector("#lightboxClose");

const menuTabs = document.querySelectorAll(".menu-tab");
const menuItems = document.querySelectorAll(".menu-item");

const reservationForm = document.querySelector("#reservationForm");
const reservationDate = document.querySelector("#reservationDate");

/* MENU MOBILE */

menuButton?.addEventListener("click", () => {
  navLinks?.classList.toggle("open");
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks?.classList.remove("open");
  });
});

/* HEADER CHE CAMBIA ALLO SCROLL */

function updateHeaderState() {
  if (!siteHeader) return;

  siteHeader.classList.toggle("scrolled", window.scrollY > 40);
}

updateHeaderState();
window.addEventListener("scroll", updateHeaderState);

/* ANNO AUTOMATICO FOOTER */

if (year) {
  year.textContent = new Date().getFullYear();
}

/* ANIMAZIONI ALLO SCROLL */

if ("IntersectionObserver" in window && revealElements.length > 0) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.14,
      rootMargin: "0px 0px -70px 0px",
    }
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => {
    element.classList.add("is-visible");
  });
}

/* FILTRO MENU */

menuTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const selectedCategory = tab.dataset.category;

    menuTabs.forEach((item) => {
      item.classList.remove("active");
    });

    tab.classList.add("active");

    menuItems.forEach((item) => {
      const itemCategory = item.dataset.category;
      const shouldShow =
        selectedCategory === "all" || selectedCategory === itemCategory;

      item.style.display = shouldShow ? "" : "none";
    });
  });
});

/* LIGHTBOX GALLERIA */

function openLightbox(imageUrl, altText) {
  if (!lightbox || !lightboxImage) return;

  lightboxImage.src = imageUrl;
  lightboxImage.alt = altText || "Foto ingrandita";
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  if (!lightbox || !lightboxImage) return;

  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
  document.body.style.overflow = "";
}

galleryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const imageUrl = button.dataset.image;
    const image = button.querySelector("img");

    if (imageUrl) {
      openLightbox(imageUrl, image?.alt || "Foto ingrandita");
    }
  });
});

lightboxClose?.addEventListener("click", closeLightbox);

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

/* DATA MINIMA PRENOTAZIONE */

function getTodayYmd() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

if (reservationDate) {
  reservationDate.min = getTodayYmd();

  reservationDate.addEventListener("click", () => {
    if (typeof reservationDate.showPicker === "function") {
      reservationDate.showPicker();
    }
  });
}

/* CONTROLLO MARTEDÌ CHIUSO */

function isTuesday(dateValue) {
  if (!dateValue) return false;

  const [year, month, day] = dateValue.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.getDay() === 2;
}

function formatItalianDate(dateValue) {
  if (!dateValue) return "";

  const [year, month, day] = dateValue.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

/* FORM PRENOTAZIONE WHATSAPP */

reservationForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(reservationForm);

  const name = formData.get("name") || "";
  const people = formData.get("people") || "";
  const date = formData.get("date") || "";
  const time = formData.get("time") || "";
  const message = formData.get("message") || "Nessuna nota particolare";

  if (isTuesday(date)) {
    alert("Il martedì Sa Scogliera è chiusa. Scegli un altro giorno.");
    return;
  }

  const whatsappText =
    `Ciao, vorrei prenotare un tavolo da Sa Scogliera.\n\n` +
    `Nome: ${name}\n` +
    `Persone: ${people}\n` +
    `Data: ${formatItalianDate(date)}\n` +
    `Ora: ${time}\n` +
    `Note: ${message}\n\n` +
    `Mi confermate la disponibilità?`;

  const whatsappUrl =
    `https://wa.me/393406291315?text=${encodeURIComponent(whatsappText)}`;

  window.open(whatsappUrl, "_blank", "noopener");
});

/* TASTIERA */

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeLightbox();
    navLinks?.classList.remove("open");
  }
});
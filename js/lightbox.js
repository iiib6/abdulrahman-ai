/* ============================================================
   عبود | Portfolio — Lightbox Modal
   ============================================================ */

const lightbox = document.getElementById("lightbox");
const lbImage = document.getElementById("lb-image");
const lbCaption = document.getElementById("lb-caption");
let currentIndex = 0;

function bindLightboxTriggers() {
  document.querySelectorAll("[data-lightbox]").forEach((trigger) => {
    trigger.removeEventListener("click", openLightboxFromEvent);
    trigger.addEventListener("click", openLightboxFromEvent);
  });
}

function openLightboxFromEvent(event) {
  event.preventDefault();
  const id = String(event.currentTarget.dataset.lightbox);
  const index = visibleProjects.findIndex((p) => String(p.id) === id);
  if (index !== -1) openLightbox(index);
}

function openLightbox(index) {
  currentIndex = index;
  updateLightboxContent();
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function navigateLightbox(direction) {
  if (!lightbox.classList.contains("open") || visibleProjects.length === 0) return;
  const next = (currentIndex + direction + visibleProjects.length) % visibleProjects.length;
  openLightbox(next);
}

function updateLightboxContent() {
  const project = visibleProjects[currentIndex];
  if (!project) return;
  lbImage.src = project.image;
  lbImage.alt = project.title;
  lbCaption.textContent = project.title;
}

function initLightbox() {
  const closeBtn = document.getElementById("lb-close");
  const prevBtn = document.getElementById("lb-prev");
  const nextBtn = document.getElementById("lb-next");

  closeBtn.addEventListener("click", closeLightbox);
  prevBtn.addEventListener("click", () => navigateLightbox(-1));
  nextBtn.addEventListener("click", () => navigateLightbox(1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowRight") navigateLightbox(1);
    if (event.key === "ArrowLeft") navigateLightbox(-1);
  });
}

document.addEventListener("DOMContentLoaded", initLightbox);

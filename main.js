const envelope = document.querySelector(".hero-letter");
const letter = document.querySelector("#motivation-letter");

const detailsDialog = document.querySelector("#details-dialog");
const detailsTitle = document.querySelector("#details-title");
const detailsBody = document.querySelector("#details-body");
document.querySelectorAll("[data-details]").forEach((button) => {
  button.addEventListener("click", () => {
    const content = document.getElementById(button.dataset.details);
    if (!content) return;
    detailsTitle.textContent = content.dataset.title;
    detailsBody.replaceChildren(content.content.cloneNode(true));
    detailsDialog.showModal();
  });
});

envelope.addEventListener("click", () => {
  letter.showModal();
});

letter.addEventListener("click", (event) => {
  if (event.target === letter) {
    const bounds = letter.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      letter.close();
    }
  }
});

const zhenya = document.querySelector(".zhenya-section");
const zhenyaPin = zhenya.querySelector(".zhenya-section__pin");
const zhenyaLayout = zhenya.querySelector(".zhenya-section__layout");
const zhenyaCard = zhenya.querySelector(".zhenya-card");
const siteHeader = document.querySelector(".site-header");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let pinTop = 0;
let revealDistance = 0;
let scrollFrame = 0;

function updateZhenyaPapers() {
  scrollFrame = 0;
  if (reducedMotion.matches) return;

  const start = zhenya.getBoundingClientRect().top;
  const progress = Math.max(0, Math.min(1, (pinTop - start) / revealDistance));
  const offset = (1 - progress) * zhenyaLayout.offsetWidth;
  zhenya.style.setProperty("--paper-offset", `${offset}px`);
}

function measureZhenya() {
  zhenya.classList.toggle("is-scroll-reveal", !reducedMotion.matches);
  if (reducedMotion.matches) return;

  // Fit the blue card, not the entire decorative canvas, inside the viewport.
  const viewportHeight = window.innerHeight;
  const headerHeight = siteHeader ? siteHeader.getBoundingClientRect().height : 0;
  const margin = 12;
  const availableHeight = Math.max(1, viewportHeight - headerHeight - 2 * margin);
  zhenya.style.removeProperty("--scene-max-width");
  const naturalWidth = zhenyaLayout.offsetWidth;
  const naturalCardHeight = zhenyaCard.getBoundingClientRect().height;
  if (naturalCardHeight > availableHeight) {
    const fittedWidth = Math.floor(naturalWidth * availableHeight / naturalCardHeight);
    zhenya.style.setProperty("--scene-max-width", `${Math.max(1, fittedWidth)}px`);
  }

  const pinHeight = zhenyaPin.offsetHeight;
  const pinBounds = zhenyaPin.getBoundingClientRect();
  const cardBounds = zhenyaCard.getBoundingClientRect();
  const cardTop = cardBounds.top - pinBounds.top;
  const cardBottom = cardBounds.bottom - pinBounds.top;
  // Begin only when the bottom edge is visible and the title clears the header.
  pinTop = Math.max(headerHeight + margin - cardTop,
    Math.min(0, viewportHeight - margin - cardBottom));
  revealDistance = Math.max(320, window.innerHeight * 0.65);

  zhenya.style.setProperty("--pin-height", `${pinHeight}px`);
  zhenya.style.setProperty("--pin-top", `${pinTop}px`);
  zhenya.style.setProperty("--reveal-distance", `${revealDistance}px`);
  updateZhenyaPapers();
}

window.addEventListener("scroll", () => {
  if (!scrollFrame && !reducedMotion.matches) {
    scrollFrame = requestAnimationFrame(updateZhenyaPapers);
  }
}, { passive: true });

window.addEventListener("resize", measureZhenya);
reducedMotion.addEventListener("change", measureZhenya);
measureZhenya();

const zaharPaper = document.querySelector(".zahar-section__paper");

function setZaharPaper(open) {
  zaharPaper.setAttribute("aria-expanded", String(open));
}

zaharPaper.addEventListener("pointerenter", (event) => {
  if (event.pointerType === "mouse") setZaharPaper(true);
});

zaharPaper.addEventListener("pointerleave", (event) => {
  if (event.pointerType === "mouse") setZaharPaper(false);
});

zaharPaper.addEventListener("click", (event) => {
  if (event.pointerType === "mouse" && event.detail !== 0) return;
  setZaharPaper(zaharPaper.getAttribute("aria-expanded") !== "true");
});

zaharPaper.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setZaharPaper(false);
});

// The project cards follow the scroll into the open envelope.
const letterLayout = document.querySelector(".letter-section__layout");
const envelopeFront = letterLayout.querySelector(".letter-section__front");
const letterCards = [
  { selector: ".letter-section__photo--top", x: .08, y: -.30, width: .85 },
  { selector: ".letter-section__note", x: .45, y: -.15, width: .40 },
  { selector: ".letter-section__photo--left", x: .04, y: -.10, width: .48 },
  { selector: ".letter-section__photo--center", x: .20, y: -.06, width: .78 }
].map((card) => ({ ...card, element: letterLayout.querySelector(card.selector) }));

let letterFrame = 0;

function updateLetterCards() {
  letterFrame = 0;
  if (reducedMotion.matches) {
    letterCards.forEach(({ element }) => element.style.removeProperty("transform"));
    return;
  }

  const viewportHeight = window.innerHeight;
  const headerHeight = siteHeader ? siteHeader.getBoundingClientRect().height : 0;
  const scroll = -letterLayout.getBoundingClientRect().top;
  const frontX = envelopeFront.offsetLeft;
  const frontY = envelopeFront.offsetTop;
  const frontWidth = envelopeFront.offsetWidth;
  if (!frontWidth || !envelopeFront.offsetHeight) return;

  // All cards reach their final position before the envelope leaves the screen.
  const finish = Math.max(0,
    frontY + envelopeFront.offsetHeight - viewportHeight + 24,
    frontY - viewportHeight * .65);
  const readingLine = headerHeight + (viewportHeight - headerHeight) * .23;
  const minimumTravel = Math.max(120, viewportHeight * .25);

  letterCards.forEach(({ element, x, y, width }) => {
    const startX = element.offsetLeft;
    const startY = element.offsetTop;
    const startWidth = element.offsetWidth;
    if (!startWidth) return;

    // Each card starts moving when it reaches the reading area.
    const start = Math.min(startY - readingLine, finish - minimumTravel);
    const progress = Math.max(0, Math.min(1, (scroll - start) / (finish - start)));
    const targetX = frontX + x * frontWidth;
    const targetY = frontY + y * frontWidth;
    const targetScale = width * frontWidth / startWidth;
    const dx = (targetX - startX) * progress;
    const dy = (targetY - startY) * progress;
    const scale = 1 + (targetScale - 1) * progress;

    element.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
  });
}

function requestLetterUpdate() {
  if (!letterFrame) letterFrame = requestAnimationFrame(updateLetterCards);
}

window.addEventListener("scroll", requestLetterUpdate, { passive: true });
window.addEventListener("resize", requestLetterUpdate);
window.addEventListener("load", requestLetterUpdate);
reducedMotion.addEventListener("change", requestLetterUpdate);
requestLetterUpdate();

// Keep only the visible brand's continuous animations running.
if ("IntersectionObserver" in window) {
  const brandObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      entry.target.classList.toggle("is-motion-offscreen", !entry.isIntersecting);
    }
  }, { rootMargin: "80px 0px" });

  document.querySelectorAll(".hero-title, .footer-brand__layout")
    .forEach((brand) => brandObserver.observe(brand));
}

// E starts upright and falls once when Zhenya's name comes into view.
const fallingLetter = document.querySelector(".zhenya-card__letter--e");
if ("IntersectionObserver" in window) {
  const fallObserver = new IntersectionObserver((entries, observer) => {
    if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= .8)) {
      fallingLetter.classList.add("is-falling");
      observer.disconnect();
    }
  }, { threshold: .8 });
  fallObserver.observe(fallingLetter);
} else {
  fallingLetter.classList.add("is-falling");
}

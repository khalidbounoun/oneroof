// Menu mobile, en-tête de l'accueil, apparition des photos au défilement.
const root = document.documentElement;

// Menu mobile : ouverture plein écran, fermeture avec Échap, au clic sur un lien ou au passage en version bureau.
const toggle = document.querySelector(".menu-toggle");
const nav = document.getElementById("menu");

if (toggle && nav) {
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    root.classList.toggle("menu-is-open", open);
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });

  matchMedia("(min-width: 901px)").addEventListener("change", () => setOpen(false));
}

// Accueil : l'en-tête reste posé sur la photographie, puis devient plein une fois la photo passée.
// Le panoramique de la photo s'arrête quand elle n'est plus à l'écran.
const header = document.querySelector(".site-header");
const hero = document.querySelector(".hero");

if (header && hero && "IntersectionObserver" in window) {
  new IntersectionObserver(
    ([entry]) => {
      header.classList.toggle("is-solid", !entry.isIntersecting);
      hero.classList.toggle("is-paused", !entry.isIntersecting);
    },
    { rootMargin: `-${header.offsetHeight}px 0px 0px 0px` },
  ).observe(hero);
}

// Les photos situées plus bas dans la page se découvrent à leur arrivée à l'écran.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const pending = [...document.querySelectorAll("[data-reveal]")].filter(
    (element) => element.getBoundingClientRect().top > innerHeight,
  );

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove("is-pending");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );

  for (const element of pending) {
    element.classList.add("is-pending");
    observer.observe(element);
  }
}

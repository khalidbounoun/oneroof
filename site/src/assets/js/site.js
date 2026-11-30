// Menu mobile : ouverture, fermeture avec Échap, fermeture au passage en version bureau.
const toggle = document.querySelector(".menu-toggle");
const nav = document.getElementById("menu");

if (toggle && nav) {
  const close = () => {
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  };

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      close();
      toggle.focus();
    }
  });

  matchMedia("(min-width: 861px)").addEventListener("change", close);
}

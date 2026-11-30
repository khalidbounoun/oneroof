export default {
  name: "One Roof",
  url: "https://oneroof.ma",
  email: "contact@oneroof.ma",
  city: "Casablanca",
  year: new Date().getFullYear(),
  nav: [
    { url: "/societe/", label: "La société" },
    { url: "/approche/", label: "Approche" },
    { url: "/patrimoine/", label: "Patrimoine" },
  ],
  mailto(subject) {
    return `mailto:contact@oneroof.ma?subject=${encodeURIComponent(subject)}`;
  },
};

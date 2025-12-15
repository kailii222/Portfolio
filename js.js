// Barre de progression
window.addEventListener("scroll", () => {
  const scrollTop = document.documentElement.scrollTop;
  const height =
    document.documentElement.scrollHeight -
    document.documentElement.clientHeight;
  document.getElementById("progress-bar").style.width =
    (scrollTop / height) * 100 + "%";

  document.getElementById("backToTop").style.display =
    scrollTop > 300 ? "block" : "none";
});

// Bouton retour en haut
document.getElementById("backToTop").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

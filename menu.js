// Menu du téléphone : le bouton l'ouvre, Échap ou un lien le referme.
const bouton = document.querySelector(".repli"), menu = document.getElementById("menu");
document.documentElement.classList.add("js");
const etat = (ouvert) => { bouton.setAttribute("aria-expanded", ouvert); menu.classList.toggle("deplie", ouvert); };
bouton.addEventListener("click", () => etat(bouton.getAttribute("aria-expanded") === "false"));
menu.addEventListener("click", (e) => e.target.closest("a") && etat(false));
addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("deplie")) { etat(false); bouton.focus(); } });

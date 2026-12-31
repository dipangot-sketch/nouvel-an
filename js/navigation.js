const $ = id => document.getElementById(id);
const Scenes = {}; // actions à l'entrée de chaque scène
function aller(nom) {
  document.querySelectorAll(".scene").forEach(s => {
    s.classList.toggle("active", s.id === nom);
    if (s.id !== nom) s.querySelectorAll("video").forEach(v => v.pause());
  });
  Scenes[nom]?.();
}

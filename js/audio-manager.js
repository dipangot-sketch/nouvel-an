const Son = (() => {
  const ambiance = new Audio("assets/audio/ambiance.mp3");
  ambiance.loop = true;
  let active = false;
  const jouer = () => ambiance.play().catch(() => {});
  return {
    lancer() { active = true; jouer(); },
    couper() { active = false; ambiance.pause(); },
    visibilite(cache) { if (cache) ambiance.pause(); else if (active) jouer(); }
  };
})();

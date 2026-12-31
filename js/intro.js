(() => {
  const video = $("v-intro");
  let lancee = false, finie = false;
  const suite = () => { if (finie) return; finie = true; aller("carte"); };
  video.onended = suite;
  $("intro").addEventListener("click", () => {
    if (lancee) return suite();
    lancee = true;
    Son.lancer();
    document.querySelector(".coeur").hidden = true;
    video.play().catch(() => { lancee = false; if (video.error) suite(); });
  });
})();

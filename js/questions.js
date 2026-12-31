(() => {
  const non = $("non"), scene = $("carte");
  let n = 0, dernier = 0;
  $("question").textContent = CONTENU.questions[0];
  Scenes.carte = () => $("v-carte").play().catch(() => {});
  $("oui").onclick = () => aller("lettre");
  function fuir(e) {
    e.preventDefault();
    if (Date.now() - dernier < 350) return;
    dernier = Date.now();
    if (!non.classList.contains("fuit")) { scene.append(non); non.classList.add("fuit"); }
    const x = 16 + Math.random() * (scene.clientWidth - non.offsetWidth - 32);
    const y = 50 + Math.random() * (scene.clientHeight - non.offsetHeight - 100);
    non.style.left = x + "px";
    non.style.top = y + "px";
    non.style.transform = `rotate(${Math.random() * 30 - 15}deg)`;
    $("question").textContent = CONTENU.questions[++n % CONTENU.questions.length];
  }
  ["pointerenter", "pointerdown", "click"].forEach(t => non.addEventListener(t, fuir));
})();

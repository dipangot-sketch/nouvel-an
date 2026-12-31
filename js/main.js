document.addEventListener('DOMContentLoaded', () => {
  const C = window.CONTENU || (typeof CONTENU !== 'undefined' ? CONTENU : {});
  let current = 1;

  // Décor allégé
  const deco = document.getElementById('decor-global');
  if (deco) {
    for (let i = 0; i < 8; i++) { const p = document.createElement('span'); p.className = 'particule'; p.style.left = Math.random()*100+'%'; p.style.top = (40+Math.random()*55)+'%'; p.style.animationDelay = (Math.random()*8)+'s'; deco.appendChild(p); }
    for (let i = 0; i < 8; i++) { const p = document.createElement('span'); p.className = 'petale'; p.style.left = Math.random()*100+'%'; p.style.animationDelay = (Math.random()*10)+'s'; p.style.animationDuration = (8+Math.random()*6)+'s'; deco.appendChild(p); }
    for (let i = 0; i < 6; i++) { const c = document.createElement('span'); c.className = 'coeur'; c.style.left = Math.random()*100+'%'; c.style.animationDelay = (Math.random()*12)+'s'; c.style.animationDuration = (9+Math.random()*6)+'s'; deco.appendChild(c); }
  }

  const amb = new Audio('assets/audio/ambiance.mp3');
  amb.loop = true;
  const VOL_AMB = 0.26;
  let ambStarted = false;
  function startAmb() { if (current === 6) return; if (!ambStarted) { ambStarted = true; amb.volume = VOL_AMB; amb.play().catch(()=>{}); } else { if (amb.paused) amb.play().catch(()=>{}); amb.volume = VOL_AMB; } }
  function muteAmb() { amb.volume = 0; }
  function unmuteAmb() { if (current === 2 || current === 3 || current === 4) { if (!ambStarted) startAmb(); else { if (amb.paused) amb.play().catch(()=>{}); amb.volume = VOL_AMB; } } }
  function stopAmbDef() { amb.pause(); amb.volume = 0; ambStarted = false; }

  function goTo(n) {
    if (current === n) return;
    document.querySelectorAll('.scene').forEach(s => s.classList.remove('active'));
    document.getElementById('scene-' + n)?.classList.add('active');
    current = n;
    if (n === 2) { startAmb(); const vc = document.getElementById('video-carte'); if (vc) { vc.muted = true; vc.play().catch(()=>{}); } }
    if (n === 3) initGalerie();
    if (n === 5) { stopAmbDef(); initRadio(); }
    if (n === 6) { stopAmbDef(); initFinale(); }
  }

  const s1 = document.getElementById('scene-1');
  const vIntro = document.getElementById('video-intro');
  const flou = document.getElementById('flou-intro');
  let introStarted = false, introDone = false;
  function nextIntro() { if (introDone) return; introDone = true; vIntro?.pause(); goTo(2); }
  s1?.addEventListener('click', () => {
    if (!introStarted) {
      introStarted = true; flou?.classList.add('cache');
      if (vIntro) { vIntro.muted = false; vIntro.volume = 1; vIntro.play().catch(nextIntro); vIntro.addEventListener('ended', nextIntro, { once: true }); } else nextIntro();
    } else nextIntro();
  });

  const qEl = document.getElementById('question-carte');
  const btnOui = document.getElementById('btn-oui');
  const btnNon = document.getElementById('btn-non');
  const qs = C.questions || ["Question ?"];
  let qi = 0;
  if (qEl) qEl.textContent = qs[0];
  function fuirNon(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (!btnNon) return;
    const r = btnNon.getBoundingClientRect(), w = innerWidth, h = innerHeight;
    btnNon.style.left = (30 + Math.random()*(w-r.width-60)) + 'px';
    btnNon.style.top = (30 + Math.random()*(h-r.height-60)) + 'px';
    btnNon.style.transform = `rotate(${Math.random()*40-20}deg)`;
    qi = (qi + 1) % qs.length;
    if (qEl) qEl.textContent = qs[qi];
  }
  btnNon?.addEventListener('click', fuirNon);
  btnOui?.addEventListener('click', () => goTo(4));

  const s4 = document.getElementById('scene-4');
  const env = document.getElementById('enveloppe');
  const pap = document.getElementById('papier');
  const lt = document.getElementById('lettre-texte');
  const fullText = C.lettre || '';
  let opened = false, typed = false;
  function typeAll(instant) {
    if (!lt) return;
    if (instant) { lt.textContent = fullText; typed = true; return; }
    let i = 0; lt.textContent = '';
    const t = setInterval(() => { if (i >= fullText.length) { clearInterval(t); typed = true; return; } lt.textContent += fullText[i++]; lt.scrollTop = lt.scrollHeight; }, 20);
  }
  s4?.addEventListener('click', () => {
    if (!opened) { opened = true; env?.classList.add('ouverte'); setTimeout(() => { pap?.classList.add('ouverte'); typeAll(false); }, 320); return; }
    if (!typed) { typeAll(true); return; }
    goTo(3);
  });

  // Galerie optimisée : on ignore automatiquement les photos trop lourdes (>2 Mo) pour éviter le lag
  let medias = [], galleryLoaded = false, justDragged = false;
  const visionneuse = document.getElementById('visionneuse');
  const visImg = document.getElementById('visionneuse-img');
  const visVid = document.getElementById('visionneuse-video');
  const visFermer = document.getElementById('visionneuse-fermer');
  let mediaOuvert = null;

  const fichiersLourds = /(^|\/)(file_000|IMG_03\d\d|IMG_36\d\d)/i;

  async function chargerMedias() {
    if (medias.length) return medias;
    const out = [];

    if (Array.isArray(C.photos) && C.photos.length) {
      const legeres = C.photos.filter(s => !fichiersLourds.test(s));
      legeres.slice(0, 16).forEach(s => out.push({ type: 'image', src: encodeURI(s) }));
    }
    if (Array.isArray(C.videos) && C.videos.length) {
      C.videos.forEach(s => out.push({ type: 'video', src: encodeURI(s) }));
    }
    if (out.length) { medias = out; return medias; }

    for (const [dir, type, re, ex] of [
      ['assets/images/', 'image', /\.(jpg|jpeg|png|webp|gif)$/i, /(poster-intro|file_000|IMG_03\d\d|IMG_36\d\d)/i],
      ['assets/videos/', 'video', /\.(mp4|webm|mov)$/i, /^(intro|final|carte)\./i]
    ]) {
      try {
        const r = await fetch(dir); if (!r.ok) continue;
        const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
        [...doc.querySelectorAll('a')].forEach(a => {
          const n = decodeURIComponent((a.getAttribute('href')||'').split('/').pop()||'');
          if (re.test(n) && !ex.test(n) && out.filter(x=>x.type===type).length < (type==='image'?16:6)) out.push({ type, src: encodeURI(dir + n) });
        });
      } catch {}
    }
    medias = out; return medias;
  }

  async function initGalerie() {
    if (galleryLoaded) return; galleryLoaded = true;
    const box = document.getElementById('photos-flottantes');
    const list = await chargerMedias();
    if (!box) return;
    box.innerHTML = '';
    const pos = [
      {l:5,t:6,w:140,h:180},{l:52,t:5,w:155,h:195},{l:22,t:26,w:160,h:200},{l:58,t:30,w:135,h:175},
      {l:6,t:46,w:150,h:190},{l:40,t:52,w:160,h:200},{l:16,t:68,w:140,h:175},{l:62,t:66,w:145,h:180}
    ];
    list.forEach((m, i) => {
      const p = pos[i % pos.length];
      let el;
      if (m.type === 'image') {
        el = document.createElement('img');
        el.src = m.src;
        el.alt = '';
        el.decoding = 'async';
      } else {
        el = document.createElement('div');
        el.innerHTML = '<span class="badge-video">▶</span>';
        el.classList.add('est-video');
      }
      el.classList.add('photo-flottante');
      Object.assign(el.style, { left:p.l+'%', top:p.t+'%', width:p.w+'px', height:p.h+'px', zIndex:i+1 });

      let sx=0, sy=0, ox=0, oy=0, moved=false, drag=false;
      el.addEventListener('pointerdown', e => {
        e.stopPropagation(); sx=e.clientX; sy=e.clientY;
        const r = el.getBoundingClientRect(); ox=r.left; oy=r.top;
        moved=false; drag=true; el.setPointerCapture?.(e.pointerId);
      });
      el.addEventListener('pointermove', e => {
        if (!drag) return; e.preventDefault();
        const dx=e.clientX-sx, dy=e.clientY-sy;
        if (Math.hypot(dx,dy)>8) moved=true;
        el.style.left=(ox+dx)+'px'; el.style.top=(oy+dy)+'px';
      });
      el.addEventListener('pointerup', () => {
        if (!drag) return; drag=false;
        if (moved) { justDragged=true; setTimeout(()=>justDragged=false, 100); }
        else ouvrirMedia(m);
      });
      box.appendChild(el);
    });
  }

  function ouvrirMedia(m) {
    if (!visionneuse) return;
    mediaOuvert = m;
    visionneuse.classList.add('ouvert');

    if (m.type === 'video') {
      muteAmb();
      if (visImg) visImg.style.display = 'none';
      if (visVid) {
        visVid.pause();
        visVid.style.display = 'block';
        visVid.style.width = 'auto';
        visVid.style.height = 'auto';
        visVid.style.maxWidth = '100%';
        visVid.style.maxHeight = '100%';
        visVid.src = m.src;
        visVid.muted = false;
        visVid.volume = 1;
        visVid.playsInline = true;
        visVid.load();
        const tenter = () => visVid.play().catch(()=>{});
        visVid.addEventListener('loadedmetadata', () => {
          if (!visVid.videoWidth || !visVid.videoHeight) return;
          if (visVid.videoWidth < visVid.videoHeight) {
            visVid.style.height = '90dvh'; visVid.style.width = 'auto'; visVid.style.maxWidth = '96vw';
          } else {
            visVid.style.width = '94vw'; visVid.style.height = 'auto'; visVid.style.maxHeight = '88dvh';
          }
        }, { once: true });
        tenter();
        visVid.addEventListener('loadeddata', tenter, { once: true });
      }
    } else {
      if (visVid) { visVid.pause(); visVid.style.display = 'none'; }
      if (visImg) {
        visImg.style.display = 'block';
        visImg.style.width = 'auto'; visImg.style.height = 'auto';
        visImg.style.maxWidth = '100%'; visImg.style.maxHeight = '100%';
        visImg.src = m.src;
      }
    }
  }

  function fermerVisionneuse() {
    if (!visionneuse) return;
    const etaitVideo = mediaOuvert && mediaOuvert.type === 'video';
    visionneuse.classList.remove('ouvert');
    if (visVid) { visVid.pause(); visVid.removeAttribute('src'); visVid.load(); visVid.style.display = 'none'; }
    if (visImg) visImg.style.display = 'none';
    mediaOuvert = null;
    if (etaitVideo) unmuteAmb();
  }

  visImg?.addEventListener('click', e => { e.stopPropagation(); fermerVisionneuse(); });
  visFermer?.addEventListener('click', e => { e.stopPropagation(); fermerVisionneuse(); });
  visionneuse?.addEventListener('click', e => { if (e.target === visionneuse) fermerVisionneuse(); });
  visVid?.addEventListener('ended', () => { unmuteAmb(); });
  document.getElementById('scene-3')?.addEventListener('click', e => {
    if (visionneuse?.classList.contains('ouvert')) return;
    if (justDragged || e.target.closest('.photo-flottante')) return;
    goTo(5);
  });

  // Radio Alastor
  let radioReady=false, blueOk=false, vocalDone=false, vocalStarted=false, ctxOsc=null, ctxNoise=null, noiseNode=null;
  let analyser=null, freqData=null, audioCtxSrc=null, audioAnalyserCtx=null;

  function initRadio() {
    if (radioReady) return; radioReady = true;
    const rq = document.getElementById('radio-question');
    if (rq && C.enigme) rq.textContent = C.enigme;
    const radioEl = document.getElementById('alastor-radio');
    const osc = document.getElementById('radio-oscillo');

    setInterval(() => {
      if (current !== 5 || !osc) return;
      if (!ctxOsc) ctxOsc = osc.getContext('2d');
      const w=osc.width, h=osc.height; ctxOsc.clearRect(0,0,w,h);
      ctxOsc.beginPath(); ctxOsc.strokeStyle = blueOk ? '#ffcf40' : '#756B70'; ctxOsc.lineWidth=1.8;
      for (let x=0; x<w; x++) {
        const y = blueOk ? h/2+Math.sin(x*0.05+Date.now()*0.005)*16 : h/2+(Math.random()-0.5)*12;
        x ? ctxOsc.lineTo(x,y) : ctxOsc.moveTo(x,y);
      }
      ctxOsc.stroke();
    }, 80);

    const val = document.getElementById('radio-valider');
    const rep = document.getElementById('radio-reponse');
    const err = document.getElementById('radio-erreur');
    const norm = s => (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();

    function valider() {
      if (norm(rep?.value) !== norm(C.reponse || 'colombe')) { if (err) err.textContent = 'Incorrect'; return; }
      if (err) err.textContent = '';
      document.getElementById('radio-etape-a')?.classList.add('radio-cache');
      document.getElementById('radio-etape-b')?.classList.remove('radio-cache');
      try {
        if (!ctxNoise) ctxNoise = new (window.AudioContext||window.webkitAudioContext)();
        if (ctxNoise.state === 'suspended') ctxNoise.resume();
        const buf = ctxNoise.createBuffer(1, ctxNoise.sampleRate*2, ctxNoise.sampleRate);
        const d = buf.getChannelData(0); for (let i=0; i<d.length; i++) d[i]=Math.random()*2-1;
        noiseNode = ctxNoise.createBufferSource(); noiseNode.buffer=buf; noiseNode.loop=true;
        const g = ctxNoise.createGain(); g.gain.value=0.05;
        noiseNode.connect(g).connect(ctxNoise.destination); noiseNode.start();
      } catch {}
      let t=0;
      const scan = setInterval(() => {
        t++;
        const fr = document.getElementById('radio-frequence');
        const ai = document.getElementById('radio-aiguille');
        if (fr) fr.textContent = (87.6 + t*0.85).toFixed(1);
        if (ai) ai.style.left = (28 + (t*7)%48)+'%';
        if (t >= 12) { clearInterval(scan); if (fr) fr.textContent='98.4'; if (ai) ai.style.left='64%'; }
      }, 100);
    }
    val?.addEventListener('click', valider);
    rep?.addEventListener('keydown', e => { if (e.key === 'Enter') valider(); });

    const audio = document.getElementById('audio-message');
    const pB = document.getElementById('prise-bleue'), pR = document.getElementById('prise-rouge');
    const fB = document.getElementById('fil-bleu'), fBR = document.getElementById('fil-bleu-reflet');
    const fR = document.getElementById('fil-rouge'), fRR = document.getElementById('fil-rouge-reflet');

    function initAnalyseurAudio() {
      if (audioAnalyserCtx || !audio) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        audioAnalyserCtx = new AC();
        if (audioAnalyserCtx.state === 'suspended') audioAnalyserCtx.resume();
        audioCtxSrc = audioAnalyserCtx.createMediaElementSource(audio);
        analyser = audioAnalyserCtx.createAnalyser();
        analyser.fftSize = 64;
        freqData = new Uint8Array(analyser.frequencyBinCount);
        audioCtxSrc.connect(analyser);
        analyser.connect(audioAnalyserCtx.destination);

        const glowEl = document.getElementById('glow');
        const sourire = document.querySelector('.sourire-alastor');
        function animLueur() {
          if (current !== 5) { requestAnimationFrame(animLueur); return; }
          if (analyser && freqData) {
            analyser.getByteFrequencyData(freqData);
            let sum = 0; for (let i=0; i<freqData.length; i++) sum += freqData[i];
            const avg = sum / freqData.length;
            const intensite = Math.min(1, Math.max(0.12, avg / 90));
            if (glowEl) glowEl.style.opacity = intensite;
            if (sourire) {
              const op = Math.min(1, 0.35 + intensite * 0.75);
              sourire.style.opacity = op;
              sourire.style.filter = `drop-shadow(0 0 ${8 + intensite*18}px rgba(255,190,40,${0.5 + intensite*0.5}))`;
              sourire.querySelectorAll('.sourire-contour').forEach(el => el.style.opacity = op);
            }
            radioEl?.classList.toggle('speaking', audio.volume > 0.02 && !audio.paused);
          }
          requestAnimationFrame(animLueur);
        }
        animLueur();
      } catch {}
    }

    const svgCoords = (svg, e) => { const pt = svg.createSVGPoint(); pt.x=e.clientX; pt.y=e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
    const curve = (x, y, f, fr) => { const d = `M 18 60 Q ${(18+x)/2} ${Math.max(60,y)+20} ${x} ${y}`; f?.setAttribute('d', d); fr?.setAttribute('d', `M 18 58 Q ${(18+x)/2} ${Math.max(58,y)+18} ${x} ${y-2}`); };
    function setAudible(on) {
      if (!blueOk) return;
      if (audio) { if (audio.paused) audio.play().catch(()=>{}); audio.volume = on ? 0.95 : 0; }
      document.getElementById('eclairs-rouges')?.setAttribute('opacity', on?'1':'0');
      radioEl?.classList.toggle('speaking', on);
    }

    if (pB) {
      let active=false; const svg=pB.ownerSVGElement;
      pB.addEventListener('pointerdown', e => { if (blueOk) return; e.preventDefault(); e.stopPropagation(); active=true; pB.setPointerCapture?.(e.pointerId); });
      pB.addEventListener('pointermove', e => { if (!active || blueOk) return; e.preventDefault(); const p=svgCoords(svg,e), x=Math.max(20,Math.min(280,p.x)), y=Math.max(20,Math.min(100,p.y)); pB.setAttribute('transform', `translate(${x-92}, ${y-60})`); curve(x,y,fB,fBR); });
      const endB = e => {
        if (!active || blueOk) return; active=false;
        const p=svgCoords(svg,e);
        if (Math.hypot(p.x-251, p.y-60) < 60) {
          blueOk=true; pB.setAttribute('transform','translate(148,0)'); curve(240,60,fB,fBR);
          document.getElementById('eclairs-bleus')?.setAttribute('opacity','1');
          try { noiseNode?.stop(); } catch {}
          stopAmbDef(); radioEl?.classList.add('lit');
          document.getElementById('radio-onde')?.classList.add('active');
          if (audio && !vocalStarted) { vocalStarted=true; audio.currentTime=0; audio.volume=0; initAnalyseurAudio(); audio.play().catch(()=>{}); }
        } else { pB.removeAttribute('transform'); curve(92,60,fB,fBR); }
      };
      pB.addEventListener('pointerup', endB); pB.addEventListener('pointercancel', endB);
    }

    if (pR) {
      let active=false; const svg=pR.ownerSVGElement;
      pR.addEventListener('pointerdown', e => {
        if (!blueOk) return; e.preventDefault(); e.stopPropagation(); active=true; pR.setPointerCapture?.(e.pointerId);
        const p=svgCoords(svg,e); pR.setAttribute('transform', `translate(${p.x-92}, ${p.y-60})`); curve(p.x,p.y,fR,fRR);
        setAudible(Math.hypot(p.x-251, p.y-60) < 60);
      });
      pR.addEventListener('pointermove', e => {
        if (!active || !blueOk) return; e.preventDefault();
        const p=svgCoords(svg,e), x=Math.max(20,Math.min(280,p.x)), y=Math.max(20,Math.min(100,p.y));
        pR.setAttribute('transform', `translate(${x-92}, ${y-60})`); curve(x,y,fR,fRR);
        setAudible(Math.hypot(p.x-251, p.y-60) < 60);
      });
      const endR = () => { if (!active) return; active=false; setAudible(false); pR.removeAttribute('transform'); curve(92,60,fR,fRR); };
      pR.addEventListener('pointerup', endR); pR.addEventListener('pointercancel', endR);
    }

    function finVocal() { if (vocalDone) return; vocalDone=true; setAudible(false); radioEl?.classList.remove('speaking'); }
    audio?.addEventListener('ended', finVocal);
    setTimeout(() => { if (vocalStarted && !vocalDone && (!audio || audio.paused || isNaN(audio.duration))) finVocal(); }, 12000);
  }

  document.getElementById('scene-5')?.addEventListener('click', e => {
    if (e.target.closest('.prise-mobile, input, button, .radio-panneau')) return;
    if (blueOk || vocalDone) goTo(6);
  });

  let finaleStarted = false;
  function initFinale() {
    if (finaleStarted) return; finaleStarted = true;
    const vf = document.getElementById('video-final');
    if (vf) { vf.muted = false; vf.volume = 1; vf.currentTime = 0; vf.play().catch(()=>{}); }
  }
});

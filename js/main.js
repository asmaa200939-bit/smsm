const PAGE = window.__PAGE__ || 'home';

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

function setFooterYear(){
  const el = $('#year');
  if (el) el.textContent = String(new Date().getFullYear());
}

function prefersReduced(){
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* Shared floating hearts */
function spawnHearts({count=22, container=document.querySelector('.floatingHearts')} = {}){
  if (!container) return;
  if (prefersReduced()) return;

  const emojiPool = ['🥹','💋','🫂','♥️','💞','🤭','👀','😍'];

  const area = window.innerWidth * window.innerHeight;
  const cap = Math.max(14, Math.min(34, Math.floor(area / 65000)));
  const finalCount = Math.min(count, cap);

  container.innerHTML = '';
  container.classList.add('is-hearts-ready');

  for (let i=0;i<finalCount;i++){
    const depth = Math.random();
    const scale = 0.65 + depth*0.9;

    const el = document.createElement('span');
    el.className = 'floatingHeart__item';
    el.setAttribute('aria-hidden','true');
    el.textContent = emojiPool[Math.floor(Math.random()*emojiPool.length)];

    const opacity = 0.28 + Math.random()*0.62;
    const left = Math.random() * 100;
    const startTop = 100 + Math.random()*20; // start below fold

    const dur = 16 + Math.random()*20; // slow upward
    const travel = 120 + Math.random()*70; // vh
    const drift = (Math.random()*2-1) * 28 * (0.6 + depth*0.7);
    const size = (12 + Math.random()*26) * scale;
    const rot = (Math.random()*18-9);

    el.style.setProperty('--lh', `${left}vw`);
    el.style.setProperty('--th', `${startTop}vh`);
    el.style.setProperty('--dur', `${dur}s`);
    el.style.setProperty('--travel', `${travel}vh`);
    el.style.setProperty('--drift', `${drift}px`);
    el.style.setProperty('--size', `${size}px`);
    el.style.setProperty('--opacity', `${opacity}`);
    el.style.setProperty('--rot', `${rot}deg`);

    container.appendChild(el);
  }
}

/* Small star particles (cheap DOM) */
function initStars(){
  // disabled to meet requirements (hearts only)
  const stars = $('.stars');
  if (stars) stars.style.display = 'none';
}


function typewriter(el, text, {speed=18, startDelay=400} = {}){
  if (!el) return;
  if (prefersReduced()) { el.textContent = text.trim(); return; }

  el.textContent = '';
  let i=0;
  const tick = () => {
    el.textContent += text[i] || '';
    i++;
    if (i < text.length) setTimeout(tick, speed);
  };
  setTimeout(tick, startDelay);
}

function initReveal(){
  if (prefersReduced()){
    $$('[data-reveal]').forEach(n=>n.classList.add('is-visible'));
    return;
  }
  const obs = new IntersectionObserver((entries)=>{
    for (const e of entries){
      if (e.isIntersecting){
        e.target.classList.add('is-visible');
        obs.unobserve(e.target);
      }
    }
  }, {threshold: 0.15});

  $$('[data-reveal]').forEach(n=>obs.observe(n));
}

/* Relationship counter */
function initCounter(){
  const start = new Date('2025-11-27T00:00:00+03:00').getTime();
  const els = {
    d: $('#cDays'),
    h: $('#cHours'),
    m: $('#cMinutes'),
    s: $('#cSeconds')
  };

  const tick = () => {
    const now = Date.now();
    let diff = Math.max(0, now - start);

    const days = Math.floor(diff / (1000*60*60*24));
    diff -= days * (1000*60*60*24);

    const hours = Math.floor(diff / (1000*60*60));
    diff -= hours * (1000*60*60);

    const minutes = Math.floor(diff / (1000*60));
    diff -= minutes * (1000*60);

    const seconds = Math.floor(diff / 1000);

    if (els.d) els.d.textContent = String(days);
    if (els.h) els.h.textContent = String(hours);
    if (els.m) els.m.textContent = String(minutes);
    if (els.s) els.s.textContent = String(seconds);
  };

  tick();
  setInterval(tick, 1000);
}

/* Fireworks (canvas) */
function fireworksOnCanvas(canvas){
  if (!canvas) return;
  if (prefersReduced()) { canvas.style.display='none'; return; }

  const ctx = canvas.getContext('2d');
  let w=0,h=0;
  const resize = () => { w = canvas.width = canvas.clientWidth; h = canvas.height = canvas.clientHeight; };
  resize();
  window.addEventListener('resize', resize);

  const sparks = [];
  const rand = (a,b)=> a + Math.random()*(b-a);

  function launch(){
    const count = Math.floor(rand(14, 26));
    const cx = rand(w*0.2, w*0.8);
    const cy = rand(h*0.15, h*0.35);
    for (let i=0;i<count;i++){
      sparks.push({
        x: cx,
        y: cy,
        vx: rand(-2.4,2.4),
        vy: rand(-3.8,-1.2),
        life: rand(420,720),
        c: Math.random()>0.5 ? 'rgba(255,133,194,1)' : 'rgba(96,165,250,1)'
      });
    }
  }

  function step(){
    ctx.clearRect(0,0,w,h);
    if (Math.random() < 0.12) launch();

    for (let i=sparks.length-1;i>=0;i--){
      const p = sparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05;
      p.life -= 16;
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, 2, 2);
      if (p.life<=0) sparks.splice(i,1);
    }

    // bloom
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = 'rgba(255,133,194,1)';
    ctx.beginPath();
    ctx.arc(w/2, h/2, 130, 0, Math.PI*2);
    ctx.fill();
    ctx.globalAlpha = 1;

    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function initHeartPage(){
  const canvas = $('#fireworks');
  fireworksOnCanvas(canvas);

  const btn = $('#continueBtn');
  btn?.addEventListener('click', ()=>{ window.location.href = './timeline.html'; });
}

function initLetterPage(){
  const el = $('#typewriter');
  if (!el) return;

  // Ensure visibility even if animations fail or styles hide content
  el.style.display = 'block';
  el.style.visibility = 'visible';
  el.style.opacity = '1';
  el.style.zIndex = '10';

  const text = `💌 إلى أجمل شخص في حياتي...\n\nفاكر يوم 27/11/2025؟ 🥹♥️\n\nاليوم اللي اتكلمنا فيه لأول مرة، ومن ساعتها وأنت بقيت جزء من يومي ومن تفاصيل حياتي. 💞\n\nوفاكرة يوم 04/12/2025، اليوم اللي ابتدينا فيه نتكلم أكتر ونعرف بعض أكتر، وكل يوم بعده كنت بحس إنك بتقرب لقلبي أكتر. 🫂♥️\n\nوفاكرة يوم 05/12/2025، لما كلمتني وأنا بعيط، وقتها حسيت براحة وأمان كبيرين، وحسيت إن فيه شخص فعلًا مهتم بيا وبيخاف على زعلي. 🥹♥️\n\nوفاكرة يوم 07/12/2025، أول مرة اعترفتلي فيها بحبك، واليوم ده هيفضل من أجمل الأيام اللي عشتها. 😍💋\n\nوفاكرة يوم 13/12/2025، لما بقيت أول شخص يخليني متأكدة من مشاعري ومن كل حاجة حلوة حاساها ناحيتك. 💞♥️\n\nوحتى يوم 15/12/2025، أول خناقة بينا... اليوم اللي عرفت فيه قد إيه زعلك بيوجعني، وقد إيه وجودك مهم بالنسبالي، وإنك حتى وإنت زعلان مني... ما هونتش عليا. 🥹🫂♥️\n\nلسه فاكرة كل لحظة بينا، أول كلام، وأول ضحكة، وأول اهتمام، وأول مرة حسيت فيها بالأمان معاك. 🤭♥️\n\nفاكرة الرسايل الطويلة، والكلام اللي مكنش بيخلص، والضحك على حاجات محدش غيرنا كان هيفهمها، والتفاصيل الصغيرة اللي يمكن أي حد يشوفها عادية، لكنها بالنسبالي كانت عالم كامل. 👀💞\n\nيمكن الصور تحفظ شكل اللحظات، لكن قلبي حفظ إحساسها. 🥹♥️\n\nويمكن الأيام تعدي، وتفضل الذكريات هي الحاجة اللي كل ما أبصلها أفتكر قد إيه كنت سعيدة بوجودك في حياتي. 🫂💞\n\nكل سنة وأنت بخير 😍♥️\n\nوكل سنة وأنت أقرب شخص لقلبي، وأجمل حد دخل حياتي، وصاحب أحلى ذكريات عشتها. 💋💞\n\nبحبك... وهفضل أحب كل تفصيلة كانت بينا. 🥹♥️🫂\n`;

  // Exact text requirement (static, no generation)
  el.textContent = `💌 إلى أجمل شخص في حياتي 🥹♥️
يمكن إحنا ماكملناش وقت طويل مع بعض، لكن كل لحظة كانت مميزة بالنسبالي. من أول يوم اتكلمنا فيه يوم 27/11/2025 وأنا حاسة إن في حاجة مختلفة.
فاكرة أول مرة سألتني فيها عن نفسي، وأول ضحكة، وأول مرة حسيت بالأمان وأنا بكلمك. فاكرة كل التفاصيل الصغيرة اللي يمكن أنت مش واخد بالك منها.
يمكن ماقولتش الكلام ده قبل كده، لكن وجودك بيفرق معايا أكتر ما تتخيل.
أتمنى يوم ميلادك يكون بداية سنة مليانة فرحة ونجاح وتحقيق لكل اللي نفسك فيه.
Happy Birthday Mahmoud 🥹♥️`;
  return;
}

function initHome(){
  const span = $('[data-typewriter]');
  const el = span;
  if (!el) return;

  const txt = el.textContent.trim();
  el.textContent = '';
  typewriter(el, txt, {speed: 18, startDelay: 600});
}

async function loadGallery(){
  // keep existing gallery logic in gallery.html; not reworking in this rebuild chunk
  const masonry = $('#masonry');
  if (!masonry) return;
  const params = new URLSearchParams(window.location.search);
  const folder = params.get('folder');

  const loading = $('#loading');
  if (loading) loading.style.display = 'block';

  let files = [];
  try{
    const res = await fetch('./assets/manifest/images.json', {cache:'no-store'});
    if (res.ok){
      const data = await res.json();
      files = Array.isArray(data.files) ? data.files : [];
    }
  }catch{}

  if (loading) loading.style.display = 'none';

  if (folder){
    const map = {
      'البداية': ['2026-06-21','WhatsApp Image 2026-06-21'],
      'الرسايل': ['WhatsApp','2026-06-24'],
      'المكالمات': ['AM','.jpeg'],
      'صورنا': ['2026-06-24','PM'],
      'صورك': ['PM'],
      'صوري': ['AM'],
      'ذكرياتنا': []
    };
    const needles = map[folder] || [];
    if (needles.length){
      const set = new Set(files.filter(f=>needles.some(n=>f.includes(n))));
      files = Array.from(set);
    }
  }

  masonry.innerHTML = '';
  if (!files.length){
    const empty = document.createElement('div');
    empty.className = 'loading';
    empty.style.display='block';
    empty.textContent = 'مافيش صور…';
    masonry.appendChild(empty);
    return;
  }

  const lightbox = $('#lightbox');
  const lbImg = $('#lightboxImg');
  const lbCap = $('#lightboxCap');
  const lbClose = $('#lightboxClose');

  files.forEach((f, idx)=>{
    const wrap = document.createElement('div');
    wrap.className = 'masonry__item';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'masonry__btn';
    btn.setAttribute('data-lightbox','1');
    btn.setAttribute('aria-label', `Open image ${idx+1}`);
    btn.style.padding='0';

    const img = document.createElement('img');
    img.className = 'masonry__img';
    img.loading = 'lazy';
    img.alt = f;
    img.src = `./images/${encodeURIComponent(f)}`;

    const cap = document.createElement('div');
    cap.className = 'masonry__cap';
    cap.textContent = f.replace(/\.jpe?g$/i,'');

    btn.appendChild(img);
    wrap.appendChild(btn);
    wrap.appendChild(cap);

    btn.addEventListener('click', ()=>{
      if (!lightbox || !lbImg) return;
      lbImg.src = `./images/${encodeURIComponent(f)}`;
      lbImg.alt = f;
      if (lbCap) lbCap.textContent = f;
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });

    masonry.appendChild(wrap);
  });

  const close = () => {
    lightbox?.classList.remove('is-open');
    if (lbImg) lbImg.src='';
    document.body.style.overflow = '';
  };
  lbClose?.addEventListener('click', close);
  lightbox?.addEventListener('click', (e)=>{ if (e.target === lightbox) close(); });
}

function initFinal(){
  const canvas = $('#finalFx');
  const veil = $('#veil');
  const photosRoot = $('#finalPhotos');

  const reduce = prefersReduced();

  // Music (WebAudio oscillator)
  const musicBtn = $('#musicBtn');
  let audioCtx = null, osc = null, gain = null;
  let playing = false;

  function startTone(){
    if (reduce) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    osc = audioCtx.createOscillator();
    gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 220;
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    const t0 = audioCtx.currentTime;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.03, t0 + 0.7);
    playing = true;
  }
  function stopTone(){
    if (!audioCtx || !gain) return;
    const t0 = audioCtx.currentTime;
    gain.gain.setValueAtTime(gain.gain.value, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
    setTimeout(()=>{
      try{ osc.stop(); }catch{}
      try{ audioCtx.close(); }catch{}
      playing = false;
    }, 650);
  }
  musicBtn?.addEventListener('click', ()=>{ playing ? stopTone() : startTone(); });

  if (veil){
    veil.classList.add('is-on');
  }

  // Start fireworks on final canvas
  if (canvas){
    // reuse fireworks
    fireworksOnCanvas(canvas);
  }

  // Load image names
  let files = [];
  const loadImages = async ()=>{
    try{
      const res = await fetch('./assets/manifest/images.json', {cache:'no-store'});
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data.files) ? data.files : [];
    }catch{
      return [];
    }
  };

  const run = async ()=>{
    if (reduce) return;

    const startDelay = 1900;
    const t0 = Date.now();

    const all = await loadImages();
    files = all;

    // After 2s: create tiles and animate from edges
    setTimeout(()=>{
      if (!photosRoot) return;
      photosRoot.innerHTML = '';

      const max = Math.min(files.length, 18); // keep perf good on mobile
      const picked = files.slice(0, max);

      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w/2;
      const cy = h/2;

      // Heart param layout
      const heartPoint = (t)=>{
        // classic heart curve (scaled)
        // t in [0, 2pi]
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
        return {x, y};
      };

      const frag = document.createDocumentFragment();

      picked.forEach((f, i)=>{
        const tile = document.createElement('div');
        tile.className = 'finalPhoto';
        tile.setAttribute('aria-hidden', 'true');
        tile.style.backgroundImage = `url(./images/${encodeURIComponent(f)})`;
        tile.style.backgroundSize = 'cover';
        tile.style.backgroundPosition = 'center';

        // initial from edges
        const side = i % 4;
        let ix = cx, iy = cy;
        if (side === 0) { ix = -40; iy = Math.random()*h; }
        if (side === 1) { ix = w+40; iy = Math.random()*h; }
        if (side === 2) { ix = Math.random()*w; iy = -40; }
        if (side === 3) { ix = Math.random()*w; iy = h+40; }

        tile.style.setProperty('--ix', `${ix}px`);
        tile.style.setProperty('--iy', `${iy}px`);

        // target on heart curve
        const t = (i / max) * Math.PI * 2;
        const p = heartPoint(t);
        const scale = Math.min(w, h) / 520;
        const tx = cx + p.x * scale;
        const ty = cy + (-p.y) * scale;

        tile.style.setProperty('--tx', `${tx}px`);
        tile.style.setProperty('--ty', `${ty}px`);

        tile.style.setProperty('--td', `${600 + i*22}ms`);
        tile.style.setProperty('--rot', `${(Math.random()*22-11)}deg`);

        frag.appendChild(tile);
      });

      photosRoot.appendChild(frag);
      photosRoot.classList.add('is-run');

      // final reveal text glow handled by CSS
    }, startDelay);
  };

  run();
}


function initData(){
  setFooterYear();
  initReveal();

  // Global FX:
  // - Floating hearts + stars on ALL pages except fireworks page (heart.html)
  if (PAGE !== 'heart'){
    spawnHearts({count:28});
    initStars();
  }

  if (PAGE === 'home') initHome();
  else if (PAGE === 'heart') initHeartPage();
  else if (PAGE === 'timeline'){
    // existing timeline already uses [data-reveal]
  }
  else if (PAGE === 'counter') initCounter();
  else if (PAGE === 'letter') initLetterPage();
  else if (PAGE === 'final') initFinal();
  else if (PAGE === 'gallery'){
    loadGallery();
  }
}

window.addEventListener('DOMContentLoaded', initData);
setTimeout(initData, 0);


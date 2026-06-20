/* ============================
   CONFIG
   ============================ */
const TARGET_DAY = 19;
const TARGET_MONTH = 6;
const TARGET_YEAR = 2003;
const PASSWORD = '1962003';

const HERO_IMG = '\u0627\u0644\u0635\u0648\u0631/\u0627\u0644\u0631\u0621\u064a\u0633\u064a\u0629.jpeg';
const TOTAL_GALLERY = 10;

/* ============================
   PASSWORD / DATE PARSING
   ============================ */
function parseDateInput(val) {
  var clean = val.trim();
  var m = clean.match(/^(\d{1,2})\s*[\/\-\.,\s]\s*(\d{1,2})\s*[\/\-\.,\s]\s*(\d{4})$/);
  if (m) return { d: +m[1], mo: +m[2], y: +m[3] };
  m = clean.match(/^(\d{1,2})\s*[\/\-\.,\s]\s*(\d{1,2})\s*[\/\-\.,\s]\s*(\d{2})$/);
  if (m) return { d: +m[1], mo: +m[2], y: 2000 + +m[3] };
  m = clean.match(/^(\d{6,8})$/);
  if (m) {
    var s = m[1];
    if (s.length === 6) return { d: +s.slice(0,2), mo: +s.slice(2,4), y: 2000 + +s.slice(4,6) };
    if (s.length === 7) return { d: +s.slice(0,2), mo: +s[2], y: +s.slice(3) };
    if (s.length === 8) return { d: +s.slice(0,2), mo: +s.slice(2,4), y: +s.slice(4) };
  }
  return null;
}

function checkPassword(val) {
  var p = parseDateInput(val);
  if (!p) return false;
  return p.d === TARGET_DAY && p.mo === TARGET_MONTH && p.y === TARGET_YEAR;
}

/* ============================
   AGE CALCULATION
   ============================ */
function calculateAge() {
  var now = new Date();
  var bd = new Date(TARGET_YEAR, TARGET_MONTH - 1, TARGET_DAY);
  var age = now.getFullYear() - bd.getFullYear();
  var mo = now.getMonth() - bd.getMonth();
  if (mo < 0 || (mo === 0 && now.getDate() < bd.getDate())) age--;
  return Math.max(0, age);
}

/* ============================
   THREE.JS BACKGROUND
   ============================ */
function initThree() {
  if (typeof THREE === 'undefined') return;
  var canvas = document.getElementById('bg-canvas');
  var scene = new THREE.Scene();

  var camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 24;

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  var gold = new THREE.Color(0xc9953c);
  var rose = new THREE.Color(0xd4836a);

  var ambient = new THREE.AmbientLight(0x222244, 0.6);
  scene.add(ambient);

  var keyLight = new THREE.DirectionalLight(gold, 1.2);
  keyLight.position.set(5, 8, 6);
  scene.add(keyLight);

  var fillLight = new THREE.DirectionalLight(rose, 0.6);
  fillLight.position.set(-5, -2, 4);
  scene.add(fillLight);

  function makeMesh(geo, color, pos) {
    var mat = new THREE.MeshStandardMaterial({
      color: color,
      metalness: 0.4,
      roughness: 0.3,
      transparent: true,
      opacity: 0.25,
      wireframe: false,
    });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    scene.add(mesh);
    return mesh;
  }

  var ico = makeMesh(new THREE.IcosahedronGeometry(1.8, 0), gold, [-4, 1, -3]);
  var torus = makeMesh(new THREE.TorusGeometry(1.6, 0.5, 16, 32), rose, [5, -1, -4]);
  var octa = makeMesh(new THREE.OctahedronGeometry(1.5, 0), 0x88aacc, [0, 3, -6]);
  var torusKnot = makeMesh(new THREE.TorusKnotGeometry(1.2, 0.4, 48, 8), gold, [3, 4, -5]);

  var extra = [];
  for (var i = 0; i < 20; i++) {
    var size = 0.08 + Math.random() * 0.15;
    var g = new THREE.SphereGeometry(size, 6);
    var m = new THREE.MeshStandardMaterial({
      color: Math.random() > 0.5 ? gold : rose,
      transparent: true,
      opacity: 0.1 + Math.random() * 0.2,
    });
    var sphere = new THREE.Mesh(g, m);
    sphere.position.set(
      (Math.random() - 0.5) * 30,
      (Math.random() - 0.5) * 20,
      -8 - Math.random() * 8
    );
    scene.add(sphere);
    extra.push(sphere);
  }

  var mouseX = 0;
  var mouseY = 0;
  var targetX = 0;
  var targetY = 0;

  document.addEventListener('mousemove', function (e) {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  document.addEventListener('touchmove', function (e) {
    if (e.touches.length === 1) {
      mouseX = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
    }
  }, { passive: true });

  function animate() {
    requestAnimationFrame(animate);
    targetX += (mouseX - targetX) * 0.05;
    targetY += (mouseY - targetY) * 0.05;

    ico.rotation.x += 0.003;
    ico.rotation.y += 0.005;
    torus.rotation.x += 0.004;
    torus.rotation.z += 0.003;
    octa.rotation.x += 0.005;
    octa.rotation.y += 0.007;
    torusKnot.rotation.x += 0.006;
    torusKnot.rotation.y += 0.008;

    extra.forEach(function (s, i) {
      s.rotation.x += 0.001 * (i % 3 + 1);
      s.rotation.y += 0.002 * (i % 2 + 1);
    });

    var px = targetX * 1.5;
    var py = targetY * 1.2;

    ico.position.x = -4 + px * 0.6;
    ico.position.y = 1 + py * 0.5;
    torus.position.x = 5 + px * 0.8;
    torus.position.y = -1 + py * 0.4;
    octa.position.x = 0 + px * 0.5;
    octa.position.y = 3 + py * 0.6;
    torusKnot.position.x = 3 + px * 0.7;
    torusKnot.position.y = 4 + py * 0.5;

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

/* ============================
   GSAP REVEAL
   ============================ */
function revealContent() {
  if (typeof gsap === 'undefined') {
    document.querySelectorAll('.hero-reveal').forEach(function (el) {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    document.getElementById('age-number').textContent = calculateAge();
    return;
  }
  var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.fromTo('.hero-reveal', {
    y: 40,
    opacity: 0,
  }, {
    y: 0,
    opacity: 1,
    duration: 1,
    stagger: 0.15,
  });

  var targetAge = calculateAge();
  var ageObj = { val: 0 };
  tl.to(ageObj, {
    val: targetAge,
    duration: 1.2,
    ease: 'power2.out',
    onUpdate: function () {
      document.getElementById('age-number').textContent = Math.round(ageObj.val);
    },
  }, '-=0.4');

  if (typeof ScrollTrigger !== 'undefined') {
    gsap.utils.toArray('.letter-p').forEach(function (el) {
      gsap.from(el, {
        scrollTrigger: { trigger: el, start: 'top 85%' },
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
      });
    });

    gsap.from('.letter-sign', {
      scrollTrigger: { trigger: '.letter-sign', start: 'top 90%' },
      y: 20,
      opacity: 0,
      duration: 0.6,
      delay: 0.2,
    });
  }
}

/* ============================
   GALLERY
   ============================ */
function initGallery() {
  var grid = document.getElementById('gallery-grid');
  if (!grid) return;

  for (var i = 1; i <= TOTAL_GALLERY; i++) {
    var item = document.createElement('div');
    item.className = 'gallery-item';

    var img = document.createElement('img');
    img.dataset.src = '\u0627\u0644\u0635\u0648\u0631/\u0631\u0642\u0645 (' + i + ').jpeg';
    img.alt = '\u0635\u0648\u0631\u0629 ' + i;
    img.loading = 'lazy';

    item.appendChild(img);
    grid.appendChild(item);
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var img = entry.target.querySelector('img');
        if (img && img.dataset.src) {
          img.src = img.dataset.src;
          delete img.dataset.src;
          img.onload = function () {
            entry.target.classList.add('loaded');
            if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
          };
          img.onerror = function () {
            entry.target.classList.add('loaded');
          };
        }
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '200px' });

  var items = grid.querySelectorAll('.gallery-item');
  items.forEach(function (item) { observer.observe(item); });
}

/* ============================
   LIGHTBOX
   ============================ */
function initLightbox() {
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCounter = document.getElementById('lb-counter');
  var closeBtn = document.getElementById('lb-close');
  var prevBtn = document.getElementById('lb-prev');
  var nextBtn = document.getElementById('lb-next');

  var sources = [];
  var current = 0;
  var startX = 0;
  var isDragging = false;

  function update() {
    lbImg.src = sources[current];
    lbCounter.textContent = (current + 1) + ' / ' + sources.length;
  }

  function close() {
    lb.classList.add('is-hidden');
    lb.classList.remove('visible');
    document.body.style.overflow = '';
  }

  function prev() {
    if (sources.length === 0) return;
    current = (current - 1 + sources.length) % sources.length;
    update();
  }

  function next() {
    if (sources.length === 0) return;
    current = (current + 1) % sources.length;
    update();
  }

  document.querySelectorAll('.gallery-item').forEach(function (item, idx) {
    item.addEventListener('click', function () {
      var img = item.querySelector('img');
      if (!img) return;
      var src = img.src || img.dataset.src;
      if (!src) return;
      sources = [];
      document.querySelectorAll('.gallery-item img').forEach(function (otherImg) {
        sources.push(otherImg.src || otherImg.dataset.src);
      });
      current = sources.indexOf(src);
      if (current === -1) { current = idx; sources[idx] = src; }
      if (sources.length === 0) return;
      update();
      lb.classList.remove('is-hidden');
      lb.classList.add('visible');
      document.body.style.overflow = 'hidden';
    });
  });

  closeBtn.addEventListener('click', close);

  prevBtn.addEventListener('click', function (e) { e.stopPropagation(); prev(); });
  nextBtn.addEventListener('click', function (e) { e.stopPropagation(); next(); });

  document.addEventListener('keydown', function (e) {
    if (lb.classList.contains('is-hidden')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });

  lb.addEventListener('click', function (e) {
    if (e.target === lb) close();
  });

  lb.addEventListener('touchstart', function (e) {
    startX = e.touches[0].clientX;
    isDragging = true;
  }, { passive: true });

  lb.addEventListener('touchmove', function (e) {
    if (!isDragging) return;
    e.preventDefault();
  }, { passive: false });

  lb.addEventListener('touchend', function (e) {
    if (!isDragging) return;
    isDragging = false;
    var endX = e.changedTouches[0].clientX;
    var diff = startX - endX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) next();
      else prev();
    }
  }, { passive: true });
}

/* ============================
   AUDIO PLAYER
   ============================ */
function initPlayer() {
  var audio = document.getElementById('bgm');
  var btn = document.getElementById('player-btn');
  var icon = document.getElementById('player-icon');
  var progress = document.getElementById('player-progress');
  var bar = document.getElementById('player-bar');
  var timeDisplay = document.getElementById('player-time');
  var toggle = document.getElementById('sound-toggle');

  var isPlaying = false;

  function formatTime(s) {
    var m = Math.floor(s / 60);
    var sec = Math.floor(s % 60);
    return m + ':' + (sec < 10 ? '0' : '') + sec;
  }

  function updateProgress() {
    if (audio.duration) {
      var pct = (audio.currentTime / audio.duration) * 100;
      progress.style.width = pct + '%';
      timeDisplay.textContent = formatTime(audio.currentTime);
    }
  }

  function play() {
    audio.play().then(function () {
      isPlaying = true;
      icon.textContent = '\u23F8';
      if (toggle) toggle.textContent = '\uD83D\uDD0A';
    }).catch(function () {});
  }

  function pause() {
    audio.pause();
    isPlaying = false;
    icon.textContent = '\u25B6';
    if (toggle) toggle.textContent = '\uD83D\uDD07';
  }

  function togglePlay() {
    if (isPlaying) pause();
    else play();
  }

  btn.addEventListener('click', togglePlay);

  if (toggle) {
    toggle.style.display = 'flex';
    toggle.addEventListener('click', togglePlay);
  }

  bar.addEventListener('click', function (e) {
    var rect = bar.getBoundingClientRect();
    var pct = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * audio.duration;
  });

  audio.addEventListener('timeupdate', updateProgress);

  audio.addEventListener('loadedmetadata', function () {
    timeDisplay.textContent = formatTime(0);
  });

  audio.addEventListener('ended', function () {
    isPlaying = false;
    icon.textContent = '\u25B6';
    if (toggle) toggle.textContent = '\uD83D\uDD07';
    progress.style.width = '0%';
  });
}

/* ============================
   CONFETTI
   ============================ */
function initConfetti() {
  var canvas = document.getElementById('confetti-canvas');
  var ctx = canvas.getContext('2d');
  var particles = [];
  var running = false;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  var colors = ['#c9953c', '#d4836a', '#f2e3d4', '#e8a87c', '#88aacc', '#f5d6a8'];

  function spawn(count) {
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.5,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 3,
        rot: Math.random() * 360,
        rv: (Math.random() - 0.5) * 8,
        gravity: 0.05 + Math.random() * 0.08,
        alpha: 1,
      });
    }
  }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var toRemove = [];
    particles.forEach(function (p, i) {
      p.x += p.vx;
      p.vy += p.gravity;
      p.y += p.vy;
      p.rot += p.rv;
      p.alpha -= 0.002;
      if (p.alpha <= 0 || p.y > canvas.height + 20) {
        toRemove.push(i);
        return;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    for (var j = toRemove.length - 1; j >= 0; j--) {
      particles.splice(toRemove[j], 1);
    }
    if (particles.length > 0 || running) {
      requestAnimationFrame(draw);
    }
  }

  function burst() {
    if (!running) {
      running = true;
      draw();
    }
    spawn(120);
  }

  document.getElementById('celebrate-btn').addEventListener('click', function () {
    burst();
    setTimeout(function () {
      spawn(80);
    }, 400);
    setTimeout(function () {
      spawn(60);
    }, 900);
    setTimeout(function () {
      if (particles.length === 0) running = false;
    }, 4000);
  });
}

/* ============================
   SPARKLE PARTICLES
   ============================ */
function spawnSparkles(count) {
  if (typeof gsap === 'undefined') return;
  var colors = ['#c9953c', '#d4836a', '#f2e3d4', '#e8a87c', '#88aacc'];
  for (var i = 0; i < count; i++) {
    var el = document.createElement('div');
    el.className = 'sparkle';
    var size = 4 + Math.random() * 8;
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.left = (40 + Math.random() * 20) + '%';
    el.style.top = (40 + Math.random() * 20) + '%';
    document.body.appendChild(el);
    gsap.set(el, { scale: 0, opacity: 1, x: 0, y: 0 });
    gsap.to(el, {
      x: (Math.random() - 0.5) * 400,
      y: (Math.random() - 0.5) * 400,
      scale: 1 + Math.random(),
      opacity: 0,
      duration: 0.8 + Math.random() * 0.6,
      ease: 'power2.out',
      onComplete: function () { if (el.parentNode) el.parentNode.removeChild(el); },
    });
  }
}

var sparkleContainer;

function initMouseTrail() {
  if (window.innerWidth < 768) return;
  sparkleContainer = document.createElement('div');
  sparkleContainer.className = 'mouse-trail';
  document.body.appendChild(sparkleContainer);
  var trail = [];
  document.addEventListener('mousemove', function (e) {
    if (document.getElementById('lock-screen') && !document.getElementById('lock-screen').classList.contains('hidden')) return;
    var now = Date.now();
    trail = trail.filter(function (t) { return now - t.t < 80; });
    if (trail.length > 0 && now - trail[trail.length - 1].t < 30) return;
    var dot = document.createElement('div');
    dot.className = 'trail-dot';
    var size = 2 + Math.random() * 4;
    dot.style.width = size + 'px';
    dot.style.height = size + 'px';
    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';
    dot.style.background = ['#c9953c', '#d4836a', '#f2e3d4'][Math.floor(Math.random() * 3)];
    sparkleContainer.appendChild(dot);
    trail.push({ t: now, el: dot });
    if (typeof gsap !== 'undefined') {
      gsap.to(dot, { opacity: 0, y: -15, scale: 0, duration: 0.6, ease: 'power2.out',
        onComplete: function () { if (dot.parentNode) dot.parentNode.removeChild(dot); },
      });
    }
  });
}

/* ============================
   SCROLL PROGRESS
   ============================ */
function initScrollProgress() {
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.id = 'scroll-progress';
  document.body.appendChild(bar);
  var fill = document.createElement('div');
  fill.className = 'scroll-progress-fill';
  bar.appendChild(fill);
  window.addEventListener('scroll', function () {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (h <= 0) { fill.style.width = '0%'; return; }
    fill.style.width = (window.scrollY / h * 100) + '%';
  });
}

/* ============================
   LOCK SCREEN
   ============================ */
function initLock() {
  var form = document.getElementById('lock-form');
  var input = document.getElementById('pw-input');
  var error = document.getElementById('lock-error');
  var lock = document.getElementById('lock-screen');
  var lockCard = lock.querySelector('.lock-card');
  var content = document.getElementById('content');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var val = input.value.trim();
    if (typeof gsap === 'undefined') {
      if (val === PASSWORD || checkPassword(val)) {
        lock.classList.add('hidden');
        content.classList.remove('is-hidden');
        document.body.style.overflow = '';
        initThree();
        revealContent();
        var audio = document.getElementById('bgm');
        if (audio) audio.play().catch(function () {});
      } else {
        error.textContent = '\u0644\u0644\u0623\u0633\u0641 \u0645\u0634 \u0635\u062D. \u062D\u0627\u0648\u0644 \u062A\u0627\u0646\u064A';
        input.value = ''; input.focus();
      }
      return;
    }

    if (val === PASSWORD || checkPassword(val)) {
      input.disabled = true;
      spawnSparkles(40);

      var tl = gsap.timeline({
        onComplete: function () {
          lock.style.display = 'none';
          document.body.style.overflow = '';
          initThree();
          var audio = document.getElementById('bgm');
          if (audio) {
            audio.play().then(function () {
              var icon = document.getElementById('player-icon');
              if (icon) icon.textContent = '\u23F8';
              var toggle = document.getElementById('sound-toggle');
              if (toggle) toggle.textContent = '\uD83D\uDD0A';
            }).catch(function () {});
          }
        },
      });

      tl.to(lockCard, {
        scale: 0.85,
        opacity: 0,
        y: -30,
        duration: 0.4,
        ease: 'power3.in',
      }, 0);

      tl.to('.lock-pattern', {
        opacity: 0,
        duration: 0.35,
      }, 0);

      tl.to(lock, {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
      }, 0.2);

      content.classList.remove('is-hidden');
      content.style.opacity = '0';

      tl.to(content, { opacity: 1, duration: 0.3 }, 0.5);

      tl.fromTo('.hero-reveal', {
        y: 40,
        opacity: 0,
      }, {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
      }, 0.6);

      tl.call(function () {
        var targetAge = calculateAge();
        var ageObj = { val: 0 };
        gsap.to(ageObj, {
          val: targetAge,
          duration: 1.3,
          ease: 'power2.out',
          onUpdate: function () {
            document.getElementById('age-number').textContent = Math.round(ageObj.val);
          },
        });
      }, [], '-=0.2');

      tl.call(function () {
        if (typeof ScrollTrigger !== 'undefined') {
          gsap.utils.toArray('.letter-p').forEach(function (el) {
            gsap.from(el, {
              scrollTrigger: { trigger: el, start: 'top 85%' },
              y: 30,
              opacity: 0,
              duration: 0.7,
              ease: 'power2.out',
            });
          });
          gsap.from('.letter-sign', {
            scrollTrigger: { trigger: '.letter-sign', start: 'top 90%' },
            y: 20,
            opacity: 0,
            duration: 0.6,
            delay: 0.2,
          });
        }
      }, [], 0.8);

    } else {
      if (typeof gsap !== 'undefined') {
        gsap.fromTo('.lock-card', { x: 0 }, { x: 8, duration: 0.05, repeat: 3, yoyo: true, ease: 'none' });
      }
      error.textContent = '\u0644\u0644\u0623\u0633\u0641 \u0645\u0634 \u0635\u062D. \u062D\u0627\u0648\u0644 \u062A\u0627\u0646\u064A';
      input.value = '';
      input.focus();
    }
  });
}

/* ============================
   INIT
   ============================ */
document.addEventListener('DOMContentLoaded', function () {
  initLock();
  initGallery();
  initLightbox();
  initPlayer();
  initConfetti();
  initMouseTrail();
  initScrollProgress();
});

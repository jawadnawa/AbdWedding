(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const intro = $('intro');
  const env = $('envelopeVideo');
  const main = $('main');
  const music = $('invitationMusic');
  const musicToggle = $('musicToggle');
  let started = false;
  let opened = false;
  let fallback;

  function syncMusic() {
    const active = !music.paused && !music.ended;
    musicToggle.classList.toggle('muted', !active);
    musicToggle.setAttribute('aria-pressed', String(active));
    musicToggle.setAttribute('aria-label', active ? 'إيقاف الموسيقى مؤقتًا' : 'تشغيل الموسيقى');
  }
  function playMusic() {
    music.volume = .72;
    Promise.resolve(music.play()).catch(syncMusic);
  }
  music.addEventListener('play', syncMusic);
  music.addEventListener('pause', syncMusic);
  music.addEventListener('ended', syncMusic);
  music.addEventListener('error', syncMusic);
  musicToggle.addEventListener('click', () => music.paused ? playMusic() : music.pause());

  function finish() {
    if (opened) return;
    opened = true;
    clearTimeout(fallback);
    intro.classList.add('closed');
    document.body.classList.remove('locked');
    main.removeAttribute('inert');
    musicToggle.hidden = false;
    syncMusic();
    env.pause();
    setTimeout(() => { intro.hidden = true; }, 1000);
  }
  function start() {
    if (started || opened) return;
    started = true;
    intro.classList.add('playing');
    playMusic();
    env.currentTime = 0;
    Promise.resolve(env.play()).catch(finish);
    fallback = setTimeout(finish, Math.max(12000, ((env.duration || 8.2) + 3) * 1000));
  }
  $('openInvitation').addEventListener('click', start);
  env.addEventListener('click', start);
  $('skipIntro').addEventListener('click', finish);
  env.addEventListener('ended', finish);
  env.addEventListener('error', () => { if (started) finish(); });
  intro.hidden = false;
  document.body.classList.add('locked');
  main.setAttribute('inert', '');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();

  // Start of the new engagement celebration in Jordan time.
  const date = new Date('2027-01-08T17:00:00+03:00').getTime();
  function tick() {
    const n = Math.max(0, date - Date.now());
    const values = [Math.floor(n / 864e5), Math.floor(n / 36e5) % 24, Math.floor(n / 6e4) % 60, Math.floor(n / 1e3) % 60];
    ['days', 'hours', 'minutes', 'seconds'].forEach((id, i) => $(id).textContent = String(values[i]).padStart(2, '0'));
    if (!n) $('countdownMessage').textContent = 'حان موعد فرحتنا!';
    return n;
  }
  if (tick()) {
    const timer = setInterval(() => { if (!tick()) clearInterval(timer); }, 1000);
  }

  function scratchSetup(canvas) {
    const parent = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) { canvas.remove(); return; }
    let down = false, marks = 0, revealed = false, last = null;
    let width = 0, height = 0;
    function cover() {
      if (revealed) return;
      const r = parent.getBoundingClientRect();
      if (!r.width || !r.height) return;
      if (width === r.width && height === r.height) return;
      width = r.width; height = r.height;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, '#f5ead6'); g.addColorStop(.5, '#e5cfae'); g.addColorStop(1, '#f9eedf');
      ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#c5a57355'; ctx.lineWidth = 1;
      for (let i = -height; i < width + height; i += 18) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + height, height); ctx.stroke();
      }
      ctx.fillStyle = '#72542e'; ctx.textAlign = 'center';
      ctx.font = '24px Georgia'; ctx.fillText('✦', width / 2, height / 2 - 7);
      ctx.font = '13px Tahoma, Arial, sans-serif'; ctx.fillText(canvas.dataset.cover, width / 2, height / 2 + 20, width - 12);
      marks = 0;
    }
    function reveal() {
      if (revealed) return;
      revealed = true;
      observer?.disconnect();
      canvas.style.transition = 'opacity .55s';
      canvas.style.opacity = '0';
      canvas.style.pointerEvents = 'none';
      setTimeout(() => canvas.remove(), 600);
    }
    function erase(e) {
      if (revealed) return;
      const r = canvas.getBoundingClientRect();
      const point = { x: e.clientX - r.left, y: e.clientY - r.top };
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 45; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (last) {
        ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(point.x, point.y); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(point.x, point.y, 22.5, 0, Math.PI * 2); ctx.fill();
      if (last && Math.hypot(point.x - last.x, point.y - last.y) > 3) marks++;
      last = point;
      if (marks > 32) reveal();
    }
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(cover) : null;
    cover(); observer?.observe(parent);
    canvas.addEventListener('pointerdown', e => {
      down = true; last = null;
      canvas.setPointerCapture(e.pointerId); erase(e);
    });
    canvas.addEventListener('pointermove', e => { if (down) erase(e); });
    const end = () => { down = false; last = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); }
    });
  }
  document.querySelectorAll('.scratch-card canvas').forEach(scratchSetup);

})();

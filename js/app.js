/* ==========================================================================
   Lời mời Giáng sinh — vanilla JS (không framework, không build step)
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Config & helpers
     ------------------------------------------------------------------------ */
  var cfg = window.INVITE_CONFIG || {};
  var slides = Array.isArray(cfg.slides) ? cfg.slides.filter(Boolean) : [];
  var ui = cfg.ui || {};
  var proposal = cfg.proposal || {};
  var answerCfg = cfg.answer || {};
  var STEPS = Math.max(1, Math.min(20, parseInt(cfg.noGrowthSteps, 10) || 10));

  var SYMBOLS = {
    reindeer: 1, snowman: 1, santa: 1, gift: 1, candy: 1, tree: 1,
    holly: 1, heart: 1, star: 1, sparkle: 1, snowflake: 1
  };

  function byId(id) { return document.getElementById(id); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function asArray(v) { return Array.isArray(v) ? v : []; }
  function symbolOr(name, fallback) { return SYMBOLS[name] ? name : fallback; }
  function focusEl(el) {
    if (el && typeof el.focus === 'function') {
      try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    }
  }
  function scrollToTop() {
    if (window.scrollY > 0) {
      try { window.scrollTo(0, 0); } catch (e) { window.scrollTo(0, 0); }
    }
  }

  var ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ESC_MAP[c]; });
  }

  /* ------------------------------------------------------------------------
     DOM refs & state
     ------------------------------------------------------------------------ */
  var screens = {
    story: byId('screenStory'),
    ask: byId('screenAsk'),
    answer: byId('screenAnswer')
  };
  var slideHost = byId('slideHost');
  var btnPrev = byId('btnPrev');
  var btnNext = byId('btnNext');
  var btnNextLabel = byId('btnNextLabel');
  var dotsWrap = byId('dots');

  var askTitle = byId('askTitle');
  var btnYes = byId('btnYes');
  var btnNo = byId('btnNo');
  var choiceStage = byId('choiceStage');
  var choiceCaption = byId('choiceCaption');

  var answerTitle = byId('answerTitle');
  var btnReplay = byId('btnReplay');

  var currentScreen = 'story';
  var slideIndex = 0;
  var preloaded = {};
  var timers = { confetti: 0 };
  var fx = { burstConfetti: function () {} };

  var choice = {
    noCount: 0,
    eaten: false,
    hideTimer: 0
  };

  var DEFAULT_CAPTIONS = [
    'Em bấm thử xem… nút Có đang chờ kìa!',
    'Ơ… nút Có tự nhiên to ra một tí rồi!',
    'Nút Có vẫn đang lớn thêm đó nha…',
    'Em chắc chắn chưa? Nút Có to lắm rồi!',
    'Nút Không vẫn bấm được, nhưng mà…',
    'Nút Có đang tiến lại gần nút Không rồi!',
    'Hay là mình đổi ý sớm cho lành nhỉ?',
    'Nút Có sắp ăn hết chỗ rồi đó nha…',
    'Còn 2 lần bấm nữa là nút Không biến mất đó!',
    'Lần cuối nha, nút Không sắp bị ăn mất rồi!',
    'Nút Không đã bị nút Có ăn mất rồi!'
  ];

  /* ------------------------------------------------------------------------
     Story slides
     ------------------------------------------------------------------------ */
  function imagePath(file) {
    return 'assets/images/' + encodeURIComponent(String(file || 'moment-01.webp'));
  }

  function photoMarkup(photo, eager) {
    var file = (photo && photo.src) ? String(photo.src) : 'moment-01.webp';
    var pos = photo && photo.position ? photo.position : '50% 50%';
    var alt = (photo && photo.alt) || 'Ảnh kỷ niệm';
    var caption = (photo && photo.caption) || '';
    return (
      '<figure class="polaroid">' +
        '<div class="polaroid__img-wrap">' +
          '<img src="' + esc(imagePath(file)) + '" width="720" height="960" alt="' + esc(alt) + '"' +
            ' loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async"' +
            ' fetchpriority="' + (eager ? 'high' : 'low') + '"' +
            ' style="--pos:' + esc(pos) + '" draggable="false">' +
        '</div>' +
        (caption ? '<figcaption class="polaroid__caption">' + esc(caption) + '</figcaption>' : '') +
      '</figure>'
    );
  }

  function slideMarkup(slide) {
    var decor = slide.decor || {};
    var peek = symbolOr(decor.peek, 'santa');
    var edge = symbolOr(decor.edge, 'gift');
    if (['reindeer', 'snowman', 'santa'].indexOf(peek) === -1) peek = 'santa';
    if (['gift', 'candy', 'tree'].indexOf(edge) === -1) edge = 'gift';
    var stampIcon = symbolOr(ui.stampIcon, 'tree');
    if (['tree', 'star', 'heart', 'gift', 'snowflake'].indexOf(stampIcon) === -1) stampIcon = 'tree';
    var photos = asArray(slide.photos).slice(0, 2).map(function (p, i) {
      return photoMarkup(p, slideIndex === 0 && i === 0);
    }).join('');

    return (
      '<div class="card-wrap card-wrap--story">' +
        '<svg class="peek-char peek-char--right" aria-hidden="true"><use href="#st-' + peek + '"></use></svg>' +
        '<svg class="edge-char edge-char--left edge-char--' + edge + '" aria-hidden="true"><use href="#st-' + edge + '"></use></svg>' +
        '<article class="card card--story">' +
          '<div class="card-top">' +
            '<p class="eyebrow">' +
              '<svg class="eyebrow-holly" aria-hidden="true"><use href="#st-holly"></use></svg>' +
              '<span>' + esc(slide.kicker || pad2(slideIndex + 1)) + '</span>' +
            '</p>' +
            '<div class="stamp" aria-hidden="true">' +
              '<svg><use href="#st-' + stampIcon + '"></use></svg>' +
              '<span>' + esc(ui.stampText || 'NOEL') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="story-grid">' +
            '<div class="story-copy">' +
              '<h1 class="display slide-title">' + esc(slide.title || '') + '</h1>' +
              '<p class="slide-message">' + esc(slide.message || '') + '</p>' +
              (slide.signature
                ? '<p class="slide-sign"><span>' + esc(slide.signature) + '</span>' +
                  '<svg aria-hidden="true"><use href="#st-heart"></use></svg></p>'
                : '') +
            '</div>' +
            '<div class="photo-stack" role="group" aria-label="Ảnh kỷ niệm">' +
              '<svg class="photo-sparkle photo-sparkle--1" aria-hidden="true"><use href="#st-sparkle"></use></svg>' +
              '<svg class="photo-sparkle photo-sparkle--2" aria-hidden="true"><use href="#st-sparkle"></use></svg>' +
              photos +
            '</div>' +
          '</div>' +
        '</article>' +
      '</div>'
    );
  }

  function wireImageFade(root) {
    Array.prototype.forEach.call(root.querySelectorAll('.polaroid img'), function (img) {
      var done = function () { img.classList.add('is-loaded'); };
      if (img.complete && img.naturalWidth > 0) { done(); return; }
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }

  function preloadSlide(index) {
    var slide = slides[index];
    if (!slide) return;
    asArray(slide.photos).slice(0, 2).forEach(function (p) {
      var file = p && p.src ? String(p.src) : '';
      if (!file || preloaded[file]) return;
      preloaded[file] = true;
      var img = new Image();
      img.decoding = 'async';
      img.src = imagePath(file);
    });
  }

  function schedulePreload(index) {
    if (!slides[index]) return;
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(function () { preloadSlide(index); }, { timeout: 1600 });
    } else {
      setTimeout(function () { preloadSlide(index); }, 700);
    }
  }

  function updateDots() {
    Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
      if (i === slideIndex) dot.setAttribute('aria-current', 'step');
      else dot.removeAttribute('aria-current');
    });
  }

  function renderSlide(index, direction) {
    if (!slides.length) return;
    slideIndex = clamp(index, 0, slides.length - 1);
    var slide = slides[slideIndex];
    slideHost.innerHTML = slideMarkup(slide);
    slideHost.dataset.anim = direction === 'prev' ? 'prev' : 'next';
    wireImageFade(slideHost);

    btnPrev.disabled = slideIndex === 0;
    var isLast = slideIndex === slides.length - 1;
    btnNextLabel.textContent = isLast
      ? (ui.nextLabelLast || ui.nextLabel || 'Tiếp tục')
      : (ui.nextLabel || 'Tiếp tục');
    updateDots();
    scrollToTop();
    schedulePreload(slideIndex + 1);
  }

  function buildDots() {
    dotsWrap.innerHTML = '';
    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot';
      dot.setAttribute('aria-label', 'Lời nhắn ' + (i + 1));
      dot.addEventListener('click', function () { goToSlide(i); });
      dotsWrap.appendChild(dot);
    });
  }

  function goNext() {
    if (currentScreen !== 'story') return;
    if (slideIndex >= slides.length - 1) { enterAsk(); return; }
    renderSlide(slideIndex + 1, 'next');
  }

  function goPrev() {
    if (currentScreen !== 'story' || slideIndex <= 0) return;
    renderSlide(slideIndex - 1, 'prev');
  }

  function goToSlide(target) {
    if (currentScreen !== 'story') return;
    target = clamp(target, 0, slides.length - 1);
    if (target === slideIndex) return;
    var dir = target > slideIndex ? 'next' : 'prev';
    renderSlide(target, dir);
  }

  /* ------------------------------------------------------------------------
     Screens
     ------------------------------------------------------------------------ */
  function showScreen(name) {
    currentScreen = name;
    ['story', 'ask', 'answer'].forEach(function (key) {
      var el = screens[key];
      var active = key === name;
      el.hidden = !active;
      el.classList.remove('is-entering');
      if (active && key !== 'story') {
        // restart the entrance animation
        void el.offsetWidth;
        el.classList.add('is-entering');
      }
    });
    scrollToTop();
  }

  function fillStaticContent() {
    // Proposal
    var eyebrow = byId('askEyebrow');
    var sub = byId('askSub');
    var plan = byId('askPlan');
    var yesLabel = byId('btnYesLabel');
    var noLabel = byId('btnNoLabel');
    var backLabel = byId('btnAskBackLabel');

    if (eyebrow) eyebrow.textContent = proposal.eyebrow || 'Điều cuối cùng anh muốn hỏi';
    if (askTitle) askTitle.textContent = proposal.title || 'Em ơi, đi chơi Noel với anh nhé?';
    if (sub) {
      sub.textContent = proposal.subtitle || '';
      sub.hidden = !proposal.subtitle;
    }
    if (plan) plan.innerHTML = ticketMarkup(proposal.plan);
    if (yesLabel) yesLabel.textContent = proposal.yesLabel || 'Có, đi thôi';
    if (noLabel) noLabel.textContent = proposal.noLabel || 'Không';
    if (backLabel) backLabel.textContent = proposal.backLabel || 'Xem lại lời nhắn';
    if (btnYes) btnYes.setAttribute('aria-label', (proposal.yesLabel || 'Có, đi thôi') + ' — đồng ý đi chơi Noel');

    // Answer
    var ansEyebrow = byId('answerEyebrow');
    var ansMsg = byId('answerMessage');
    var ansPlan = byId('answerPlan');
    var ansNote = byId('answerNote');
    var replayLabel = byId('btnReplayLabel');

    if (ansEyebrow) ansEyebrow.textContent = answerCfg.eyebrow || 'Đã chốt kèo';
    if (answerTitle) answerTitle.textContent = answerCfg.title || 'Yay! Hẹn em Noel nhé!';
    if (ansMsg) ansMsg.textContent = answerCfg.message || '';
    if (ansPlan) ansPlan.innerHTML = ticketMarkup(answerCfg.plan);
    if (ansNote) {
      ansNote.textContent = answerCfg.note || '';
      ansNote.hidden = !answerCfg.note;
    }
    if (replayLabel) replayLabel.textContent = answerCfg.replayLabel || 'Xem lại từ đầu';
  }

  function ticketMarkup(items) {
    return asArray(items).map(function (it) {
      if (!it) return '';
      return (
        '<li>' +
          '<span class="plan-ticket__label">' + esc(it.label || '') + '</span>' +
          '<span class="plan-ticket__value">' + esc(it.value || '') + '</span>' +
        '</li>'
      );
    }).join('');
  }

  /* ------------------------------------------------------------------------
     Ask screen — "Có" grows, "Không" gets eaten after 10 clicks
     ------------------------------------------------------------------------ */
  function captionFor(step) {
    var list = asArray(proposal.captions).filter(function (c) { return typeof c === 'string' && c.trim(); });
    if (!list.length) list = DEFAULT_CAPTIONS;
    if (step >= STEPS) return list[list.length - 1];
    return list[Math.min(step, list.length - 1)];
  }

  function updateCaption(step) {
    if (!choiceCaption) return;
    choiceCaption.textContent = captionFor(step);
    choiceCaption.classList.toggle('is-final', step >= STEPS);
  }

  function layoutChoice(step, instant) {
    if (!choiceStage) return;
    var W = choiceStage.clientWidth;
    if (!W) return;

    step = clamp(step, 0, STEPS);
    var p = step / STEPS;

    var gap = clamp(W * 0.03, 8, 14);
    var y0w = clamp(W * 0.42, 142, 188);
    var n0w = clamp(W * 0.27, 90, 120);
    var total0 = y0w + gap + n0w;

    // ultra-narrow fallback: squeeze everything to fit
    if (total0 > W - 4) {
      var k = (W - 4) / total0;
      y0w *= k; n0w *= k; gap *= k; total0 = W - 4;
    }

    var y0h = clamp(W * 0.155, 52, 62);
    var n0h = y0h;
    var yfw = Math.min(W * 0.96, 430);
    var ratioFinal = yfw / y0w;
    var yfh = y0h * ratioFinal;
    var stageH = Math.ceil(yfh + 16);
    var centerY = stageH / 2;

    var left0 = (W - total0) / 2;
    var ycx0 = left0 + y0w / 2;
    var ncx = left0 + y0w + gap + n0w / 2;

    var ratio = Math.pow(ratioFinal, p);
    var yw = y0w * ratio;
    var yh = y0h * ratio;
    var ycx = ycx0 + (W / 2 - ycx0) * p;

    var yfs0 = clamp(W * 0.044, 15.5, 18);
    var yfs = Math.min(yfs0 * Math.pow(ratio, 0.72), 27);

    var yx = ycx - yw / 2;
    var yy = centerY - yh / 2;
    var nx = ncx - n0w / 2;
    var ny = centerY - n0h / 2;

    if (instant) choiceStage.classList.add('no-transition');

    var vars = {
      '--stage-h': stageH.toFixed(1) + 'px',
      '--yw': yw.toFixed(2) + 'px',
      '--yh': yh.toFixed(2) + 'px',
      '--yx': yx.toFixed(2) + 'px',
      '--yy': yy.toFixed(2) + 'px',
      '--yfs': yfs.toFixed(2) + 'px',
      '--nw': n0w.toFixed(2) + 'px',
      '--nh': n0h.toFixed(2) + 'px',
      '--nx': nx.toFixed(2) + 'px',
      '--ny': ny.toFixed(2) + 'px'
    };
    Object.keys(vars).forEach(function (key) { choiceStage.style.setProperty(key, vars[key]); });

    if (instant) {
      void choiceStage.offsetWidth;
      requestAnimationFrame(function () { choiceStage.classList.remove('no-transition'); });
    }
  }

  function resetChoice() {
    clearTimeout(choice.hideTimer);
    choice.noCount = 0;
    choice.eaten = false;

    btnNo.hidden = false;
    btnNo.disabled = false;
    btnNo.removeAttribute('aria-hidden');
    btnNo.classList.remove('is-eaten', 'is-shaking');
    choiceStage.classList.remove('is-feasting', 'no-transition');

    updateCaption(0);
  }

  function handleNoClick() {
    if (currentScreen !== 'ask' || choice.eaten || choice.noCount >= STEPS) return;

    choice.noCount += 1;

    // wobble the "Không" label
    btnNo.classList.remove('is-shaking');
    void btnNo.offsetWidth;
    btnNo.classList.add('is-shaking');

    // grow "Có" (CSS transitions handle the animation)
    layoutChoice(choice.noCount);
    updateCaption(choice.noCount);

    if (choice.noCount >= STEPS) {
      choice.eaten = true;
      btnNo.disabled = true;
      btnNo.setAttribute('aria-hidden', 'true');
      focusEl(btnYes);

      // let "Có" start expanding for one frame, then swallow "Không"
      requestAnimationFrame(function () {
        if (currentScreen !== 'ask' || !choice.eaten) return;
        choiceStage.classList.add('is-feasting');
        btnNo.classList.add('is-eaten');
        clearTimeout(choice.hideTimer);
        choice.hideTimer = setTimeout(function () {
          btnNo.hidden = true;
        }, 720);
      });
    }
  }

  function handleYesClick() {
    if (currentScreen !== 'ask') return;
    enterAnswer();
  }

  function enterAsk() {
    showScreen('ask');
    resetChoice();

    requestAnimationFrame(function () {
      if (currentScreen !== 'ask') return;
      layoutChoice(0, true);
      focusEl(askTitle);
    });
  }

  function backToStory() {
    clearTimeout(timers.confetti);
    showScreen('story');
    renderSlide(slides.length - 1, 'prev');
    focusEl(btnNext);
  }

  function enterAnswer() {
    clearTimeout(timers.confetti);
    showScreen('answer');
    timers.confetti = setTimeout(function () {
      if (currentScreen === 'answer') fx.burstConfetti();
    }, 280);
    focusEl(answerTitle);
  }

  function replay() {
    clearTimeout(timers.confetti);
    showScreen('story');
    renderSlide(0, 'prev');
    try { window.scrollTo(0, 0); } catch (e) { window.scrollTo(0, 0); }
    focusEl(btnNext);
  }

  /* ------------------------------------------------------------------------
     FX canvas — snow + confetti
     ------------------------------------------------------------------------ */
  function createFX() {
    var canvas = byId('fxCanvas');
    if (!canvas) return { burstConfetti: function () {} };
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return { burstConfetti: function () {} };

    var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var reduced = !!(mqReduce && mqReduce.matches);
    var W = 0, H = 0, DPR = 1;
    var flakes = [];
    var confetti = [];
    var sprites = [];
    var rafId = 0;
    var running = false;
    var lastTime = 0;
    var resizeTimer = 0;

    var CONFETTI_COLORS = ['#d93843', '#f25a63', '#1e8a62', '#28a374', '#ffd166', '#fff8ec', '#ffe0a3', '#f7a8ad'];

    function makeSprite(soft) {
      var c = document.createElement('canvas');
      c.width = 48;
      c.height = 48;
      var x = c.getContext('2d');
      var g = x.createRadialGradient(24, 24, 0, 24, 24, 24);
      if (soft) {
        g.addColorStop(0, 'rgba(255,255,255,.85)');
        g.addColorStop(.45, 'rgba(255,255,255,.42)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
      } else {
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(.25, 'rgba(255,255,255,.95)');
        g.addColorStop(.6, 'rgba(240,250,255,.38)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
      }
      x.fillStyle = g;
      x.beginPath();
      x.arc(24, 24, 24, 0, Math.PI * 2);
      x.fill();
      return c;
    }

    function buildFlakes() {
      flakes = [];
      var total = W < 700
        ? Math.round(clamp(W / 11, 28, 44))
        : Math.round(clamp(W / 18, 46, 74));
      var softCount = Math.round(total * 0.2);
      var i;

      // Soft, out-of-focus flakes first (background layer)
      for (i = 0; i < softCount; i++) {
        var sr = rand(4, 7.5);
        flakes.push({
          soft: true,
          x: rand(-20, W + 20),
          y: rand(-20, H),
          r: sr,
          vy: rand(13, 26),
          drift: rand(8, 18),
          freq: rand(.35, .8),
          phase: rand(0, Math.PI * 2),
          alpha: rand(.13, .27)
        });
      }
      // Crisp flakes (foreground layer)
      for (i = 0; i < total - softCount; i++) {
        var cr = rand(1.05, 3.05) * (W < 700 ? .94 : 1);
        flakes.push({
          soft: false,
          x: rand(-20, W + 20),
          y: rand(-20, H),
          r: cr,
          vy: rand(19, 46) * (.72 + cr * .16),
          drift: rand(10, 27),
          freq: rand(.45, 1.05),
          phase: rand(0, Math.PI * 2),
          alpha: rand(.42, .9)
        });
      }
    }

    function resizeCanvas() {
      W = window.innerWidth || document.documentElement.clientWidth || 390;
      H = window.innerHeight || document.documentElement.clientHeight || 844;
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(W * DPR));
      canvas.height = Math.max(1, Math.round(H * DPR));
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      sprites = [makeSprite(false), makeSprite(true)];
      buildFlakes();
    }

    function drawFlake(f) {
      ctx.globalAlpha = f.alpha;
      ctx.drawImage(sprites[f.soft ? 1 : 0], f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }

    function drawStaticSnow() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        ctx.globalAlpha = f.alpha * (f.soft ? .9 : .75);
        ctx.drawImage(sprites[f.soft ? 1 : 0], f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      }
      ctx.globalAlpha = 1;
    }

    function updateSnow(dt) {
      var wind = -6;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.phase += f.freq * dt;
        f.x += (Math.sin(f.phase) * f.drift + wind) * dt;
        f.y += f.vy * dt;
        if (f.y - f.r > H + 12) {
          f.y = -12 - f.r;
          f.x = rand(-20, W + 20);
        }
        if (f.x < -32) f.x = W + 24;
        else if (f.x > W + 32) f.x = -24;
        drawFlake(f);
      }
      ctx.globalAlpha = 1;
    }

    function addConfettiBurst(ox, oy, angle, spread, speedMin, speedMax, count, scale) {
      for (var i = 0; i < count; i++) {
        var a = angle + rand(-spread, spread);
        var sp = rand(speedMin, speedMax);
        confetti.push({
          x: ox + rand(-8, 8),
          y: oy + rand(-8, 8),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          g: rand(640, 880),
          drag: rand(.982, .991),
          w: rand(5, 9.5) * scale,
          h: rand(3.5, 6.5) * scale,
          color: pick(CONFETTI_COLORS),
          rot: rand(0, Math.PI * 2),
          vr: rand(-11, 11),
          shape: Math.random() < .24 ? 'circle' : 'rect',
          sway: rand(2.4, 5),
          phase: rand(0, Math.PI * 2),
          life: 0,
          maxLife: rand(2.1, 3.35)
        });
      }
    }

    function updateConfetti(dt) {
      for (var i = confetti.length - 1; i >= 0; i--) {
        var p = confetti[i];
        p.life += dt;
        if (p.life >= p.maxLife || p.y > H + 30 || p.x < -60 || p.x > W + 60) {
          confetti.splice(i, 1);
          continue;
        }
        p.vy += p.g * dt;
        var drag = Math.pow(p.drag, dt * 60);
        p.vx *= drag;
        p.vy *= Math.pow(drag, .35);
        p.x += p.vx * dt + Math.sin(p.life * p.sway + p.phase) * 26 * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;

        var alpha = clamp((p.maxLife - p.life) / .45, 0, 1);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * .44, 0, Math.PI * 2);
          ctx.fill();
        } else {
          var flutter = .34 + .66 * Math.abs(Math.cos(p.life * p.sway * 1.55 + p.phase));
          ctx.fillRect(-p.w / 2, -p.h * flutter / 2, p.w, p.h * flutter);
        }
        ctx.restore();
      }
    }

    function frame(now) {
      if (!running) return;
      if (!lastTime) lastTime = now;
      var dt = Math.min(.05, Math.max(.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, W, H);
      updateSnow(dt);
      updateConfetti(dt);
      rafId = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduced) return;
      running = true;
      lastTime = 0;
      rafId = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }

    function burstConfetti() {
      if (reduced || !W || !H) return;
      var mobile = W < 700;
      var scale = mobile ? .9 : 1.06;
      // two side cannons + a centre pop
      addConfettiBurst(W * .03, H * .9, -Math.PI / 3, .36, 520, 860, mobile ? 30 : 42, scale);
      addConfettiBurst(W * .97, H * .9, -Math.PI * 2 / 3, .36, 520, 860, mobile ? 30 : 42, scale);
      addConfettiBurst(W * .5, H * .34, -Math.PI / 2, 1.05, mobile ? 180 : 230, mobile ? 430 : 520, mobile ? 24 : 32, scale);
      if (!running) start();
    }

    function handleResize() {
      resizeCanvas();
      if (reduced) drawStaticSnow();
      else {
        ctx.clearRect(0, 0, W, H);
        if (document.hidden) stop();
        else start();
      }
    }

    resizeCanvas();
    if (reduced) drawStaticSnow();
    else start();

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else if (!reduced) start();
    });

    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(handleResize, 130);
    }, { passive: true });

    if (mqReduce) {
      var onReduceChange = function () {
        reduced = mqReduce.matches;
        stop();
        confetti.length = 0;
        if (reduced) drawStaticSnow();
        else start();
      };
      if (mqReduce.addEventListener) mqReduce.addEventListener('change', onReduceChange);
      else if (mqReduce.addListener) mqReduce.addListener(onReduceChange);
    }

    return { burstConfetti: burstConfetti };
  }

  /* ------------------------------------------------------------------------
     Events & init
     ------------------------------------------------------------------------ */
  function bindEvents() {
    btnNext.addEventListener('click', goNext);
    btnPrev.addEventListener('click', goPrev);
    btnYes.addEventListener('click', handleYesClick);
    btnNo.addEventListener('click', handleNoClick);
    byId('btnAskBack').addEventListener('click', backToStory);
    btnReplay.addEventListener('click', replay);

    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (currentScreen !== 'story') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goNext(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev(); }
    });

    // Horizontal swipe on story slides
    var touch = null;
    screens.story.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { touch = null; return; }
      var target = e.target;
      if (target && target.closest && target.closest('button, a')) { touch = null; return; }
      touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
    }, { passive: true });

    screens.story.addEventListener('touchend', function (e) {
      if (!touch || !e.changedTouches.length) { touch = null; return; }
      var dx = e.changedTouches[0].clientX - touch.x;
      var dy = e.changedTouches[0].clientY - touch.y;
      var elapsed = Date.now() - touch.t;
      touch = null;
      if (elapsed > 900 || Math.abs(dx) < 46 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
      if (dx < 0) goNext(); else goPrev();
    }, { passive: true });

    screens.story.addEventListener('touchcancel', function () { touch = null; }, { passive: true });

    // Recalculate button geometry when viewport changes
    var resizeChoiceTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeChoiceTimer);
      resizeChoiceTimer = setTimeout(function () {
        if (currentScreen === 'ask') layoutChoice(choice.noCount, true);
      }, 100);
    }, { passive: true });

    if (window.ResizeObserver && choiceStage) {
      var lastW = 0;
      var ro = new ResizeObserver(function () {
        if (currentScreen !== 'ask' || !choiceStage.clientWidth) return;
        if (Math.abs(choiceStage.clientWidth - lastW) < 1) return;
        lastW = choiceStage.clientWidth;
        layoutChoice(choice.noCount, true);
      });
      ro.observe(choiceStage);
    }
  }

  function init() {
    if (!slides.length) {
      slideHost.innerHTML = '<div class="noscript">Chưa có lời nhắn nào trong <code>js/config.js</code>.</div>';
      return;
    }

    fillStaticContent();
    buildDots();
    fx = createFX();
    bindEvents();

    showScreen('story');
    renderSlide(0, 'next');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

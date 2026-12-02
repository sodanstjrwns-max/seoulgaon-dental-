/* ============================================================
   home.js — 서울가온치과 홈 연출 v3 "기억의 문" (2026-11-05)
   GSAP 3.12 + ScrollTrigger + Lenis(마우스/트랙패드만) — 전부 로컬 /js.
   고정은 CSS sticky, GSAP pin 없음(CLS). 이동은 transform/clip-path/opacity 만. 글자 분할은 첫 화면 제목(첫 제작본 복원)만 — 끝나면 원래 HTML 로 되돌림.
   html.mx(동작 줄이기 아님 + IO)일 때만 연출. GSAP 이 없거나 예외가 나면 mx 를 떼어 정적으로 보여준다.
   ============================================================ */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var fine = matchMedia('(pointer: fine)').matches;
  var nav = $('#nav');

  // ── 헤더 밤/낮 전환 (연출과 무관 — 항상)
  var themed = $$('[data-theme]');
  function navTheme() {
    if (!nav || !themed.length) return;
    var y = (nav.offsetHeight || 70) * 0.6, cur = 'day';
    for (var i = 0; i < themed.length; i++) {
      var r = themed[i].getBoundingClientRect();
      if (r.top <= y && r.bottom > y) { cur = themed[i].getAttribute('data-theme'); break; }
    }
    nav.classList.toggle('on-night', cur === 'night');
  }
  var navTick = false;
  w.addEventListener('scroll', function () { if (!navTick) { navTick = true; requestAnimationFrame(function () { navTheme(); navTick = false; }); } }, { passive: true });
  w.addEventListener('resize', navTheme);
  navTheme();

  // ── 공간 레일: 손으로 넘기는 모드(모바일·연출 없음) 버튼
  var scroller = $('.fac-scroller');
  function touchRail(on) {
    if (!scroller) return;
    scroller.classList.toggle('touch', !!on);
    var nv = $('.fac-nav'); if (nv) nv.classList.toggle('hide', !on);
  }
  $$('.fac-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!scroller) return;
      var dir = +b.getAttribute('data-dir') || 1;
      var item = scroller.querySelector('.fac-item');
      var step = item ? item.getBoundingClientRect().width + 20 : 360;
      scroller.scrollBy({ left: dir * step, behavior: 'smooth' });
    });
  });

  // ── 대표원장·딸 가온 영상은 첫 화면 로더(index.html 인라인 스크립트)가 맡는다 — 2026-12-02 첫 제작본 인트로 복원

  var mx = html.classList.contains('mx');
  function done() { html.classList.add('mx-done'); }
  function introDone() { html.classList.add('intro-done'); }
  function bail(err) {
    html.classList.remove('mx'); introDone(); done(); touchRail(true);
    if (err && w.console) console.error('[home.js]', err);
  }
  if (!mx) { introDone(); done(); touchRail(true); return; }
  if (!w.gsap || !w.ScrollTrigger) { bail(); return; }
  try { main(); } catch (e) { bail(e); }

  function main() {
    gsap.registerPlugin(ScrollTrigger);
    var mm = gsap.matchMedia();

    // ── 1) 관성 스크롤 (마우스·트랙패드만, 터치는 기본 스크롤)
    var lenis = null;
    if (fine && w.Lenis) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
      d.addEventListener('click', function (e) {
        var a = e.target.closest('a[href^="#"]');
        if (!a || a.getAttribute('href').length < 2) return;
        var t = d.getElementById(a.getAttribute('href').slice(1));
        if (!t) return;
        e.preventDefault(); e.stopImmediatePropagation();
        lenis.scrollTo(t, { offset: -((nav ? nav.offsetHeight : 0) + 8), duration: 1.4 });
        if (history.replaceState) history.replaceState(null, '', a.getAttribute('href'));
      }, true);
      // 드로어가 열리면 멈춤
      new MutationObserver(function () { d.body.classList.contains('menu-open') ? lenis.stop() : lenis.start(); }).observe(d.body, { attributes: true, attributeFilter: ['class'] });
    }

    // ── 2) 커서 (마우스만)
    if (fine) {
      var cur = d.createElement('div'), ring = d.createElement('div');
      cur.className = 'cur off'; ring.className = 'cur-ring off'; ring.innerHTML = '<span class="cur-txt"></span>';
      d.body.appendChild(cur); d.body.appendChild(ring);
      html.classList.add('has-cursor');
      var mx_ = -100, my_ = -100, rx = -100, ry = -100, shown = false;
      d.addEventListener('pointermove', function (e) {
        mx_ = e.clientX; my_ = e.clientY;
        if (!shown) { shown = true; rx = mx_; ry = my_; cur.classList.remove('off'); ring.classList.remove('off'); }
      }, { passive: true });
      d.addEventListener('pointerleave', function () { cur.classList.add('off'); ring.classList.add('off'); shown = false; });
      d.addEventListener('pointerdown', function () { ring.style.transform = 'translate(-50%,-50%) scale(.85)'; });
      d.addEventListener('pointerup', function () { ring.style.transform = ''; });
      gsap.ticker.add(function () {
        rx += (mx_ - rx) * 0.18; ry += (my_ - ry) * 0.18;
        cur.style.left = mx_ + 'px'; cur.style.top = my_ + 'px';
        ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      });
      var txt = ring.querySelector('.cur-txt');
      d.addEventListener('pointerover', function (e) {
        var lbl = e.target.closest('[data-cursor]');
        if (lbl) { txt.textContent = lbl.getAttribute('data-cursor') || 'VIEW'; ring.classList.add('lbl'); ring.classList.remove('on'); return; }
        var hot = e.target.closest('a,button,summary,label,[role="button"]');
        ring.classList.toggle('on', !!hot); ring.classList.remove('lbl');
      });
    }

    // ── 3) 첫 제작본 히어로(2026-04~11 운영본 b90d8ac 복원, 2026-12-02)
    //    로더가 걷히면 제목이 한 자씩 떠오르고 → 0·100세 → 문구 → 버튼·SCROLL. 금빛 입자·배경 글자 시차·제목 기울임(마우스).
    if (lenis && html.classList.contains('intro') && !html.classList.contains('gl-gone')) {
      lenis.stop();
      new MutationObserver(function (m, ob) { if (html.classList.contains('gl-gone')) { ob.disconnect(); lenis.start(); } }).observe(html, { attributes: true, attributeFilter: ['class'] });
    }
    var hc = $('.hc');
    if (hc) heroClassic(hc);
    else introDone();

    // ── 4) 문(GATE): 아치가 열리고, 주변이 밝아지고, 글이 바뀐다
    var gate = $('.gate'), arch = $('.gate-arch'), archImg = $('.gate-arch img'), paper = $('.gate-paper'), glow = $('.gate-glow'), shade = $('.gate-shade'),
      open = $('.gate-open'), tick = $('.gate-tick'), gcopy = $('.gate-copy');
    if (gate && arch) {
      gsap.set(arch, { clipPath: 'inset(56% 41% 0% 41% round 999px 999px 0px 0px)' });
      gsap.set(archImg, { scale: 1.35 });
      gsap.set(paper, { opacity: 0 });
      gsap.set(glow, { opacity: 0 });
      gsap.set(shade, { opacity: 0 });
      gsap.set(gcopy, { opacity: 0, y: 36 });
      var gtl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: gate, start: 'top top', end: function () { return '+=' + (gate.offsetHeight - w.innerHeight); }, scrub: 0.5, invalidateOnRefresh: true,
          onUpdate: function (st) {
            var th = st.progress > 0.6 ? 'day' : 'night';
            if (gate.getAttribute('data-theme') !== th) { gate.setAttribute('data-theme', th); navTheme(); }
          }
        }
      });
      gtl.fromTo(open, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.1 }, 0)
        .fromTo(tick, { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.02)
        .to(arch, { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', duration: 0.6, ease: 'power2.inOut' }, 0.12)
        .to(archImg, { scale: 1, duration: 0.78 }, 0.1)
        .to([open, tick], { opacity: 0, y: -50, duration: 0.16 }, 0.3)
        .to(glow, { opacity: 1, duration: 0.18 }, 0.26)
        .to(paper, { opacity: 1, duration: 0.3 }, 0.34)
        .to(glow, { opacity: 0, duration: 0.22 }, 0.5)
        .to(shade, { opacity: 1, duration: 0.14 }, 0.7)
        .to(gcopy, { opacity: 1, y: 0, duration: 0.18 }, 0.76);
    }

    // ── 5) 진료 원칙 6: 살짝 기울어 일어선다
    var cards = $$('.value-card');
    if (cards.length) gsap.from(cards, { opacity: 0, y: 44, rotateX: 10, transformOrigin: '50% 100%', duration: 1.1, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.values', start: 'top 85%', once: true } });

    // ── 6) 세 가지 핵심 진료 — PC: 가로 무대 / 모바일: 세로 등장
    mm.add('(min-width: 901px)', function () {
      var track = $('.tx-track'), panels = $$('.tx-panel'), bar = $('.tx-bar b'), curNum = $('.tx-cur');
      if (!track || panels.length < 2) return;
      var drive = gsap.to(track, {
        xPercent: -100 * (panels.length - 1) / panels.length, ease: 'none',
        scrollTrigger: {
          trigger: '.tx-stage', start: 'top top', end: function () { var s = $('.tx-stage'); return '+=' + (s.offsetHeight - w.innerHeight); }, scrub: 0.7, invalidateOnRefresh: true,
          onUpdate: function (st) {
            var p = st.progress;
            if (bar) bar.style.transform = 'scaleX(' + p + ')';
            var i = Math.min(panels.length - 1, Math.round(p * (panels.length - 1)));
            if (curNum) curNum.textContent = ('0' + (i + 1)).slice(-2);
          }
        }
      });
      panels.forEach(function (p) {
        var num = $('.tx-num', p), img = $('.tx-photo img', p), body = $('.tx-body', p);
        if (num) gsap.fromTo(num, { xPercent: 28 }, { xPercent: -28, ease: 'none', scrollTrigger: { containerAnimation: drive, trigger: p, start: 'left right', end: 'right left', scrub: true } });
        if (img) gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { containerAnimation: drive, trigger: p, start: 'left right', end: 'right left', scrub: true } });
        if (body) gsap.fromTo(body, { x: 60, opacity: 0.2 }, { x: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { containerAnimation: drive, trigger: p, start: 'left 80%', end: 'left 20%', scrub: true } });
      });
    });
    mm.add('(max-width: 900px)', function () {
      $$('.tx-panel').forEach(function (p) {
        gsap.from(p, { opacity: 0, y: 40, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 85%', once: true } });
      });
    });

    // ── 7) 의정부 카드: 차례로 일어선다 (마크업 불변 — class 만)
    $$('.ub-cards li').forEach(function (li) {
      ScrollTrigger.create({ trigger: li, start: 'top 92%', once: true, onEnter: function () { li.classList.add('in'); } });
    });

    // ── 8) 이야기(이름의 약속): PC 는 고정 무대 스크럽 — 아치 사진이 열리고, 사전 풀이, 세 문장이 차례로 켜진다
    var story = $('.story'), sPhoto = $('.story-photo'), sImg = $('.story-photo img'), sBg = $('.story-bg-text'), sHead = $('.story-headline'),
      sDict = $('.story-dict'), sPs = $$('.story-body p'), sSig = $('.story-signature'), sLabel = $('.story-text .sec-label');
    function lightUpTo(n) { sPs.forEach(function (p, i) { p.classList.toggle('lit', i < n); }); }
    if (story && sPhoto) {
      mm.add('(min-width: 901px)', function () {
        var tl = gsap.timeline({
          scrollTrigger: {
            trigger: story, start: 'top top', end: function () { return '+=' + Math.max(1, story.offsetHeight - w.innerHeight); },
            scrub: 0.6, invalidateOnRefresh: true,
            onUpdate: function (st) {
              var p = st.progress, n = p < 0.42 ? 0 : p < 0.56 ? 1 : p < 0.7 ? 2 : 3;
              lightUpTo(n);
            }
          }
        });
        tl.fromTo(sPhoto, { clipPath: 'inset(42% 34% 42% 34% round 999px 999px 999px 999px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 18px 18px)', duration: 0.34, ease: 'power2.inOut' }, 0)
          .fromTo(sImg, { scale: 1.28, yPercent: -9 }, { scale: 1, yPercent: 0, duration: 0.5, ease: 'none' }, 0)
          .fromTo([sLabel, sHead].filter(Boolean), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.16, stagger: 0.04 }, 0.06)
          .fromTo(sDict, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.12 }, 0.26)
          .fromTo(sSig, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.1 }, 0.74)
          .fromTo(sBg, { xPercent: 10 }, { xPercent: -10, duration: 1, ease: 'none' }, 0);
        return function () { lightUpTo(sPs.length); };
      });
      mm.add('(max-width: 900px)', function () {
        gsap.fromTo(sPhoto, { clipPath: 'inset(0% 0% 100% 0% round 999px 999px 18px 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 18px 18px)', duration: 1.4, ease: 'power4.inOut', scrollTrigger: { trigger: sPhoto, start: 'top 82%', once: true } });
        if (sImg) gsap.fromTo(sImg, { yPercent: -9 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: story, start: 'top bottom', end: 'bottom top', scrub: true } });
        if (sHead) gsap.from($$('.ph', sHead), { opacity: 0, y: 30, duration: 1.1, stagger: 0.14, ease: 'power3.out', scrollTrigger: { trigger: sHead, start: 'top 86%', once: true } });
        if (sDict) gsap.from(sDict, { opacity: 0, x: -20, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: sDict, start: 'top 88%', once: true } });
        sPs.forEach(function (p) { ScrollTrigger.create({ trigger: p, start: 'top 78%', once: true, onEnter: function () { p.classList.add('lit'); } }); });
        if (sBg) gsap.fromTo(sBg, { xPercent: 8 }, { xPercent: -8, ease: 'none', scrollTrigger: { trigger: story, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }

    // ── 9) 설명이 먼저: 사진은 제자리로, 문장은 지나가며 켜지고, 숫자는 센다
    var cImg = $('.consult-img img');
    if (cImg) gsap.fromTo(cImg, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.consult', start: 'top bottom', end: 'bottom top', scrub: true } });
    var phs = $$('.consult-quote .ph');
    if (phs.length) ScrollTrigger.create({
      trigger: '.consult-text', start: 'top 75%', end: 'top 25%', scrub: true,
      onUpdate: function (st) {
        var n = st.progress >= 0.96 ? phs.length : Math.floor(st.progress * (phs.length + 1));
        phs.forEach(function (p, i) { p.classList.toggle('lit', i < n); });
      }
    });
    $$('[data-count]').forEach(function (el) {
      var to = +el.getAttribute('data-count') || 0, o = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: 'top 92%', once: true,
        onEnter: function () { gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); } }); }
      });
    });

    // ── 10) 의료진: 사진이 아래에서 올라오며 열린다 + 두 장이 다른 속도로
    var drPhotos = $$('.dr-photo');
    if (drPhotos.length) {
      gsap.set(drPhotos, { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 18px 18px)' });
      drPhotos.forEach(function (ph, i) {
        gsap.to(ph, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 18px 18px)', duration: 1.4, delay: i * 0.15, ease: 'power4.inOut', scrollTrigger: { trigger: ph, start: 'top 85%', once: true } });
      });
      var dr2 = $('.dr-card:nth-child(2)');
      if (dr2) gsap.fromTo(dr2, { yPercent: 6 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.dr', start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    // ── 11) 저서: 책이 돌아서 정면을 본다
    var book = $('.book-cover img');
    if (book) gsap.fromTo(book, { rotateY: -26, x: '-6%' }, { rotateY: 0, x: '0%', ease: 'none', scrollTrigger: { trigger: '.book', start: 'top 85%', end: 'center 45%', scrub: 0.6 } });

    // ── 12) 공간 레일: PC 는 스크롤 따라 흐르고, 모바일은 손으로
    mm.add('(min-width: 901px)', function () {
      var track = $('.fac-track');
      if (!track || !scroller) return;
      touchRail(false);
      gsap.to(track, {
        x: function () { return -(track.scrollWidth - w.innerWidth); }, ease: 'none',
        scrollTrigger: { trigger: '.fac', start: 'top 75%', end: 'bottom 25%', scrub: 0.8, invalidateOnRefresh: true }
      });
      return function () { gsap.set(track, { clearProps: 'transform' }); };
    });
    mm.add('(max-width: 900px)', function () { touchRail(true); });

    // ── 13) 상담 띠·FAQ 제목 등장
    var cMain = $('.contact-main');
    if (cMain) gsap.from(cMain.children, { opacity: 0, y: 34, duration: 1.1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: cMain, start: 'top 82%', once: true } });

    // 서체·이미지 로드 뒤 트리거 재계산
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    w.addEventListener('load', function () { ScrollTrigger.refresh(); });
    setTimeout(done, 4500);
  }

  // ── 첫 제작본 히어로 연출 (main 안에서 호출 — GSAP·ScrollTrigger 준비된 뒤)
  function heroClassic(hc) {
    var h1 = $('.hc-h', hc), sub = $('.hc-sub', hc), btns = $('.hc-btns', hc), stats = $$('.hc-stat', hc), guide = $('.hc-scroll', hc);
    // 제목 글자 쪼개기 — 줄(.line > span)마다, 금색 em 은 em 안에서 쪼개 색 유지. 연출이 끝나면 원래 HTML 로 되돌린다(읽기 프로그램·복사).
    var lineEls = $$('.line > span', h1), lineHTML = lineEls.map(function (el) { return el.innerHTML; });
    function split(el) {
      var out = [];
      Array.prototype.slice.call(el.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var f = d.createDocumentFragment();
          n.textContent.split('').forEach(function (ch) {
            var sp = d.createElement('span'); sp.className = 'char'; sp.textContent = ch === ' ' ? ' ' : ch;
            f.appendChild(sp); out.push(sp);
          });
          el.replaceChild(f, n);
        } else if (n.nodeType === 1) out = out.concat(split(n));
      });
      return out;
    }
    var lines = lineEls.map(split);
    var words = sub ? $$('.w', sub) : [];
    lines.forEach(function (cs) { gsap.set(cs, { y: 40, opacity: 0, filter: 'blur(3px)' }); });
    gsap.set(words, { opacity: 0, y: 15, filter: 'blur(2px)' });
    if (btns) gsap.set(btns, { opacity: 0, y: 20 });
    gsap.set(stats, { opacity: 0, y: 60, scale: 0.8 });
    if (guide) gsap.set(guide, { opacity: 0, y: 20 });
    introDone(); // CSS 숨김 해제 — 이제 GSAP 시작값이 화면을 맡는다

    var restored = false;
    function finish() {
      if (restored) return; restored = true;
      lineEls.forEach(function (el, i) { el.innerHTML = lineHTML[i]; });
      gsap.set(words.concat(stats, [btns, guide]).filter(Boolean), { clearProps: 'opacity,transform,filter' });
    }
    var htl = gsap.timeline({ paused: true, onComplete: finish });
    lines.forEach(function (cs, i) {
      htl.to(cs, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'power3.out', stagger: { each: 0.04, ease: 'power2.out' } }, 0.3 + i * 0.4);
    });
    htl.to(stats, { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.2, ease: 'back.out(1.5)' }, 1.2)
      .add(countUp, 1.2)
      .to(words, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, stagger: 0.12, ease: 'power2.out' }, 1.6)
      .to(btns, { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out' }, 2.2)
      .to(guide, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 2.2);

    // 로더가 있으면 걷히는 중간(3.5초 + 0.9초)부터, 없으면 바로
    var T0 = w.__sgLoaderT0, wait = 0;
    if (html.classList.contains('intro') && typeof T0 === 'number') wait = Math.max(0, T0 + 3500 + 900 - performance.now());
    gsap.delayedCall(wait / 1000, function () { htl.play(); });
    // 안전망: 백그라운드 탭 등으로 늦어지면 끝 상태로
    setTimeout(function () { if (htl.progress() < 1) htl.progress(1); finish(); }, wait + 6500);

    // 0 · 100세 — 슬롯처럼 흔들리다 올라가 금빛으로 한 번 반짝(옛 그대로). 폭은 미리 고정해 줄이 흔들리지 않게(CLS 0).
    function countUp() {
      $$('[data-count]', hc).forEach(function (el) {
        var target = parseInt(el.getAttribute('data-count'), 10) || 0;
        if (!target) return;
        el.style.minWidth = el.offsetWidth + 'px';
        el.style.textAlign = 'center';
        var o = { v: 0 };
        var iv = setInterval(function () { el.textContent = Math.round(Math.random() * target); el.style.opacity = Math.random() > 0.3 ? '1' : '.4'; }, 50);
        setTimeout(function () {
          clearInterval(iv); el.style.opacity = '1';
          gsap.to(o, {
            v: target, duration: 2, ease: 'power2.out',
            onUpdate: function () { el.textContent = Math.round(o.v); },
            onComplete: function () {
              el.textContent = target;
              gsap.timeline()
                .to(el, { scale: 1.2, color: '#fff', textShadow: '0 0 20px rgba(191,164,106,.8)', duration: 0.15 })
                .to(el, { scale: 1, color: '#BFA46A', textShadow: '0 0 0px rgba(191,164,106,0)', duration: 0.4, ease: 'elastic.out(1,.4)', onComplete: function () { gsap.set(el, { clearProps: 'color,textShadow,transform' }); } });
            }
          });
        }, 400);
      });
    }

    // 금빛 입자 — 20개, 마우스를 피해 흩어짐. 히어로가 화면 밖이면 멈춘다.
    var cv = $('.hc-dust', hc), ctx = cv && cv.getContext ? cv.getContext('2d') : null;
    if (ctx) {
      var W = 0, H = 0, P = [], px = -999, py = -999, on = true, raf = 0, dpr = Math.min(w.devicePixelRatio || 1, 2);
      var size = function () { W = hc.offsetWidth; H = hc.offsetHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
      size(); w.addEventListener('resize', size);
      for (var i = 0; i < 20; i++) P.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.5 + 0.3, dx: (Math.random() - 0.5) * 0.25, dy: -Math.random() * 0.4 - 0.05, o: Math.random() * 0.5 + 0.1, p: Math.random() * Math.PI * 2, l: Math.random() * 200 + 100 });
      if (fine) {
        hc.addEventListener('pointermove', function (e) { var r = hc.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
        hc.addEventListener('pointerleave', function () { px = py = -999; });
      }
      var draw = function () {
        ctx.clearRect(0, 0, W, H);
        for (var j = 0; j < P.length; j++) {
          var q = P[j]; q.x += q.dx; q.y += q.dy; q.p += 0.03; q.l--;
          var ddx = q.x - px, ddy = q.y - py, dist = Math.sqrt(ddx * ddx + ddy * ddy);
          if (dist < 150 && dist > 0) { q.x += ddx / dist * 1.5; q.y += ddy / dist * 1.5; }
          var a = q.o * (Math.sin(q.p) * 0.4 + 0.6);
          if (q.y < -10 || q.l <= 0) { q.y = H + 10; q.x = Math.random() * W; q.l = Math.random() * 200 + 100; q.o = Math.random() * 0.5 + 0.1; }
          if (q.x < -10) q.x = W + 10;
          if (q.x > W + 10) q.x = -10;
          ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(212,186,130,' + a + ')'; ctx.fill();
          ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 4, 0, Math.PI * 2); ctx.fillStyle = 'rgba(191,164,106,' + a * 0.12 + ')'; ctx.fill();
          if (Math.sin(q.p * 3) > 0.95) { ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 1.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,' + a * 0.4 + ')'; ctx.fill(); }
        }
        raf = on ? requestAnimationFrame(draw) : 0;
      };
      new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(draw); }).observe(hc);
    }

    // 배경 글자 '치과치료가' 시차, SCROLL 안내는 내리면 사라짐
    $$('.hc-bg-chars span', hc).forEach(function (ch, k) {
      gsap.to(ch, { y: (k % 2 ? 1 : -1) * 80, ease: 'none', scrollTrigger: { trigger: hc, start: 'top top', end: 'bottom top', scrub: 2 } });
    });
    if (guide) gsap.to(guide.children, { opacity: 0, y: -20, ease: 'none', scrollTrigger: { trigger: hc, start: '10% top', end: '30% top', scrub: true } });

    // 마우스: 제목 살짝 기울임 · 버튼 자석
    if (fine) {
      hc.addEventListener('mousemove', function (e) {
        var r = hc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(h1, { rotateY: x * 6, rotateX: -y * 4, transformPerspective: 800, duration: 0.8, ease: 'power2.out' });
      });
      hc.addEventListener('mouseleave', function () { gsap.to(h1, { rotateY: 0, rotateX: 0, duration: 1.5, ease: 'power3.out' }); });
      $$('[data-magnet]', hc).forEach(function (b) {
        b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.4, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.25, ease: 'power2.out' }); });
        b.addEventListener('mouseleave', function () { gsap.to(b, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,.3)' }); });
      });
    }
  }
})();

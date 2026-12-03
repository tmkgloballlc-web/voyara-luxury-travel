/* Voyara — Luxury Journeys | Designed & Developed by TMK Global LLC */
(function () {
  "use strict";

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Preloader ---------- */
  function finishLoading() {
    var pre = $("#preloader");
    if (pre) pre.classList.add("is-hidden");
    document.body.classList.add("is-loaded");
  }
  window.addEventListener("load", function () { setTimeout(finishLoading, 500); });
  setTimeout(finishLoading, 4000); // safety net on slow networks

  /* ---------- Header / scroll ---------- */
  var header = $("#header");
  var toTop = $("#toTop");
  var progress = $(".to-top .progress circle");
  var ctaBg = $("#ctaBg");
  var lastY = 0;

  function onScroll() {
    var y = window.pageYOffset;
    header.classList.toggle("is-scrolled", y > 60);
    header.classList.toggle("is-hidden", y > 600 && y > lastY && !$("#nav").classList.contains("is-open"));
    lastY = y;

    toTop.classList.toggle("is-visible", y > 700);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && max > 0) progress.style.strokeDashoffset = 157 - (y / max) * 157;

    if (ctaBg && !reduceMotion) {
      var r = ctaBg.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        var limit = r.height * 0.18;
        var off = (r.top + r.height / 2 - window.innerHeight / 2) * -0.15;
        off = Math.max(-limit, Math.min(limit, off));
        ctaBg.style.transform = "translate3d(0," + off.toFixed(1) + "px,0)";
      }
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  var burger = $("#burger");
  var nav = $("#nav");
  function toggleNav(open) {
    nav.classList.toggle("is-open", open);
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open);
    document.body.classList.toggle("no-scroll", open);
  }
  burger.addEventListener("click", function () { toggleNav(!nav.classList.contains("is-open")); });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { toggleNav(false); }); });

  /* ---------- Active nav link ---------- */
  var links = $$(".nav__link");
  var sections = links.map(function (l) { return $(l.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.toggle("is-active", l.getAttribute("href") === "#" + e.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { navObs.observe(s); });
  }

  /* ---------- Hero slider ---------- */
  var slides = $$(".hero__slide");
  var dots = $$(".hero__dot");
  var heroNum = $("#heroNum");
  var heroPlace = $("#heroPlace");
  var current = 0, heroTimer;

  function showSlide(n) {
    current = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle("is-active", i === current); });
    dots.forEach(function (d, i) {
      d.classList.remove("is-active");
      if (i === current) { void d.offsetWidth; d.classList.add("is-active"); }
    });
    heroNum.textContent = ("0" + (current + 1)).slice(-2);
    heroPlace.textContent = slides[current].getAttribute("data-place");
  }
  function startHero() { clearInterval(heroTimer); heroTimer = setInterval(function () { showSlide(current + 1); }, 7000); }
  dots.forEach(function (d, i) { d.addEventListener("click", function () { showSlide(i); startHero(); }); });
  if (slides.length > 1) startHero();

  /* ---------- Reveal on scroll ---------- */
  var revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); revObs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { revObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Counters ---------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var dur = 2200, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * eased).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$("[data-count]");
  if ("IntersectionObserver" in window) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); cObs.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cObs.observe(c); });
  } else {
    counters.forEach(function (c) { c.textContent = Number(c.getAttribute("data-count")).toLocaleString("en-US"); });
  }

  /* ---------- Testimonials ---------- */
  var tItems = $$(".testi__item");
  var tDotsWrap = $("#testiDots");
  var tIndex = 0, tTimer;
  tItems.forEach(function (_, i) {
    var b = document.createElement("button");
    b.className = "testi__dot" + (i === 0 ? " is-active" : "");
    b.setAttribute("aria-label", "Testimonial " + (i + 1));
    b.addEventListener("click", function () { showTesti(i); startTesti(); });
    tDotsWrap.appendChild(b);
  });
  var tDots = $$(".testi__dot");
  function showTesti(n) {
    tIndex = (n + tItems.length) % tItems.length;
    tItems.forEach(function (t, i) { t.classList.toggle("is-active", i === tIndex); });
    tDots.forEach(function (d, i) { d.classList.toggle("is-active", i === tIndex); });
  }
  function startTesti() { clearInterval(tTimer); tTimer = setInterval(function () { showTesti(tIndex + 1); }, 6500); }
  $("#testiPrev").addEventListener("click", function () { showTesti(tIndex - 1); startTesti(); });
  $("#testiNext").addEventListener("click", function () { showTesti(tIndex + 1); startTesti(); });
  startTesti();

  /* ---------- Gallery lightbox ---------- */
  var galImgs = $$("#gallery-grid img");
  var lb = $("#lightbox"), lbImg = $("#lbImg"), lbIndex = 0;
  function openLb(i) {
    lbIndex = (i + galImgs.length) % galImgs.length;
    lbImg.src = galImgs[lbIndex].src;
    lbImg.alt = galImgs[lbIndex].alt;
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }
  function closeLb() {
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }
  galImgs.forEach(function (img, i) { img.parentElement.addEventListener("click", function () { openLb(i); }); });
  $("#lbClose").addEventListener("click", closeLb);
  $("#lbPrev").addEventListener("click", function (e) { e.stopPropagation(); openLb(lbIndex - 1); });
  $("#lbNext").addEventListener("click", function (e) { e.stopPropagation(); openLb(lbIndex + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") openLb(lbIndex - 1);
    if (e.key === "ArrowRight") openLb(lbIndex + 1);
  });

  /* ---------- Forms (front-end demo) ---------- */
  var today = new Date().toISOString().split("T")[0];
  $$('input[type="date"]').forEach(function (d) { d.min = today; });

  $("#searchForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var dest = $("#s-dest").value;
    var cd = $("#c-dest");
    $$("option", cd).forEach(function (o) { if (o.textContent === dest || dest.indexOf(o.textContent) === 0) cd.value = o.textContent; });
    if ($("#s-date").value) $("#c-date").value = $("#s-date").value;
    $("#contact").scrollIntoView({ behavior: "smooth" });
  });

  var form = $("#contactForm"), msg = $("#formMsg");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#c-name"), email = $("#c-email");
    var ok = name.value.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value);
    [name, email].forEach(function (f) { f.style.borderColor = ""; });
    if (!name.value.trim()) name.style.borderColor = "#c0563f";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) email.style.borderColor = "#c0563f";
    if (!ok) return;
    $("span", msg).textContent = "Thank you, " + name.value.trim().split(" ")[0] + "! A Voyara curator will be in touch within one business day.";
    msg.classList.add("is-visible");
    form.reset();
  });

  $("#newsForm").addEventListener("submit", function (e) {
    e.preventDefault();
    $("#newsNote").textContent = "Welcome to the Insider List — check your inbox soon.";
    e.target.reset();
  });

  /* ---------- Year ---------- */
  $("#year").textContent = new Date().getFullYear();
})();

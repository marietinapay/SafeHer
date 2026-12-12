"use strict";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = id => document.getElementById(id);

function shuffle(items){ const c = [...items]; for(let i = c.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; }

/* ---------- Accessible theme toggle ---------- */
(function(){
  const root = document.documentElement, toggle = $("themeToggle");
  if(!toggle) return;
  function apply(theme){
    const dark = theme === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    toggle.setAttribute("aria-pressed", String(dark));
    toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    const icon = toggle.querySelector(".theme-icon"), label = toggle.querySelector(".theme-label");
    if(icon) icon.textContent = dark ? "☀" : "☾";
    if(label) label.textContent = dark ? "Light mode" : "Dark mode";
    const meta = document.querySelector('meta[name="theme-color"]');
    if(meta) meta.setAttribute("content", dark ? "#17141d" : "#FFF4F5");
  }
  // Always start in light mode when the website is opened.
  apply("light");
  toggle.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
  });
})();

/* ---------- Loader ---------- */
(function(){
  const root = document.documentElement, loader = $("loader");
  const finish = () => { root.classList.remove("is-loading"); };
  if(!loader){ finish(); return; }
  const bar = $("loaderBar"), pct = $("loaderPct");
  const dur = reduceMotion ? 100 : 1100, start = performance.now();
  function tick(now){
    const t = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - t, 3);
    bar.style.width = (e * 100) + "%"; pct.textContent = Math.round(e * 100);
    if(t < 1) requestAnimationFrame(tick);
    else { loader.classList.add("done"); setTimeout(finish, 600); }
  }
  requestAnimationFrame(tick);
})();

/* ---------- Word-by-word headline reveal ---------- */
let wordCount = 0;
function splitNode(node){
  [...node.childNodes].forEach(child => {
    if(child.nodeType === 3){
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach(part => {
        if(!part) return;
        if(/^\s+$/.test(part)){ frag.append(document.createTextNode(" ")); return; }
        const outer = document.createElement("span"); outer.className = "w";
        const inner = document.createElement("span"); inner.textContent = part;
        inner.style.setProperty("--i", wordCount++);
        outer.append(inner); frag.append(outer);
      });
      child.replaceWith(frag);
    } else if(child.nodeType === 1 && child.tagName !== "BR"){
      splitNode(child);
    }
  });
}
document.querySelectorAll("[data-split]").forEach(el => { wordCount = 0; splitNode(el); });

/* ---------- Navigation ---------- */
const pages = [...document.querySelectorAll(".page")];
const nav = $("mainNav"), menuToggle = $("menuToggle"), header = $("siteHeader");
function showPage(id, fromHash){
  const target = $(id);
  if(!target || !target.classList.contains("page")) return;
  pages.forEach(p => p.classList.toggle("active", p.id === id));
  document.querySelectorAll("nav .nav-btn").forEach(b => {
    if(b.dataset.page === id) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  nav.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false");
  if(location.hash !== "#" + id) history.replaceState(null, "", "#" + id);
  window.scrollTo({top:0, behavior:"auto"});
  const h1 = target.querySelector("h1");
  if(h1 && !fromHash){ h1.setAttribute("tabindex", "-1"); h1.focus({preventScroll:true}); }
  document.dispatchEvent(new CustomEvent("pagechange", {detail:id}));
}
document.querySelectorAll("[data-page]").forEach(b => b.addEventListener("click", () => showPage(b.dataset.page)));
menuToggle.addEventListener("click", () => { const o = nav.classList.toggle("open"); menuToggle.setAttribute("aria-expanded", String(o)); });
window.addEventListener("hashchange", () => showPage(location.hash.slice(1) || "home", true));
if(location.hash && $(location.hash.slice(1))?.classList.contains("page")) showPage(location.hash.slice(1), true);
document.addEventListener("keydown", e => { if(e.key === "Escape" && nav.classList.contains("open")){ nav.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false"); menuToggle.focus(); }});

/* ---------- Scroll progress ---------- */
const progressBar = $("scrollProgressBar");
function onScroll(){
  const max = document.documentElement.scrollHeight - innerHeight, y = scrollY;
  progressBar.style.width = (max > 0 ? y / max * 100 : 0) + "%";
}
addEventListener("scroll", onScroll, {passive:true}); addEventListener("resize", onScroll); onScroll();

/* ---------- Sticker icons + marquee ---------- */
function stickerIcon(id, cls){
  const img = document.createElement("img");
  img.className = cls; img.alt = ""; img.setAttribute("aria-hidden", "true");
  img.src = "images/icons/" + id + ".svg"; return img;
}
(function(){
  const items = [["Notice","ic-eye"],["Block","ic-shield"],["Mute","ic-bell"],["Report","ic-flag"],["Protect","ic-lock"],["Speak up","ic-chat"],["Reach out","ic-heart"]];
  const track = $("marqueeTrack");
  for(let round = 0; round < 2; round++){
    items.forEach(([word, icon]) => {
      const mw = document.createElement("span"); mw.className = "mw";
      const t = document.createElement("span"); t.textContent = word;
      mw.append(t, stickerIcon(icon, "ic")); track.append(mw);
    });
  }
})();

/* ---------- Reveals + counters ---------- */
const revealEls = document.querySelectorAll(".reveal");
if("IntersectionObserver" in window){
  const io = new IntersectionObserver(es => es.forEach(en => { if(en.isIntersecting){ en.target.classList.add("is-visible"); io.unobserve(en.target); }}), {threshold:.12, rootMargin:"0px 0px -30px 0px"});
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add("is-visible"));
}

/* ---------- Story section: scroll drives the phone scene ---------- */
(function(){
  const steps = [...document.querySelectorAll(".story-step")], phone = $("storyPhone");
  if(!steps.length || !phone || !("IntersectionObserver" in window)) return;
  const so = new IntersectionObserver(es => es.forEach(en => {
    if(!en.isIntersecting) return;
    const i = Number(en.target.dataset.story);
    steps.forEach((s, k) => s.classList.toggle("is-active", k === i));
    phone.dataset.scene = String(i);
  }), {threshold:.6, rootMargin:"-10% 0px -25% 0px"});
  steps.forEach(s => so.observe(s));
})();

/* ---------- Accordion ---------- */
document.querySelectorAll(".topic-btn").forEach(btn => btn.addEventListener("click", () => {
  const topic = btn.closest(".topic"), open = topic.classList.toggle("open");
  btn.setAttribute("aria-expanded", String(open));
}));


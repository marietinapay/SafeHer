"use strict";

/* ---------- Ambient floating particles (decorative, pointer-safe) ---------- */
(function(){
  const layer = $("ambientLayer");
  if(!layer || reduceMotion || window.matchMedia("(max-width: 620px)").matches) return;
  const count = window.matchMedia("(max-width: 900px)").matches ? 12 : 20;
  const palette = ["rgba(242,139,169,.8)","rgba(177,153,226,.8)","rgba(255,194,157,.8)"];
  for(let i=0;i<count;i++){
    const el = document.createElement("span");
    const heart = i % 9 === 4;
    el.className = "ambient-particle" + (heart ? " heart" : "");
    el.style.setProperty("--x", (4 + Math.random()*92).toFixed(1) + "%");
    el.style.setProperty("--y", (18 + Math.random()*76).toFixed(1) + "%");
    el.style.setProperty("--size", heart ? (8 + Math.random()*6).toFixed(0) + "px" : (3 + Math.random()*5).toFixed(1) + "px");
    el.style.setProperty("--time", (17 + Math.random()*19).toFixed(1) + "s");
    el.style.setProperty("--delay", (-Math.random()*28).toFixed(1) + "s");
    el.style.setProperty("--dx", (-42 + Math.random()*84).toFixed(0) + "px");
    const c = palette[i % palette.length];
    el.style.setProperty("--particle-color", c);
    el.style.setProperty("--particle-glow", c.replace(/\.8\)/, ".34)"));
    layer.append(el);
  }
})();

/* ---------- Hero: dot field that reacts to the cursor + soft parallax ---------- */
(function(){
  const hero = $("hero"), cv = $("dotField");
  if(!hero || !cv) return;
  const ctx = cv.getContext("2d");
  let w = 0, h = 0, gap = 30, mx = -999, my = -999, tx = -999, ty = -999, raf = 0;
  function draw(){
    ctx.clearRect(0, 0, w, h);
    const R = 170;
    for(let y = gap / 2; y < h; y += gap){
      for(let x = gap / 2; x < w; x += gap){
        const dx = x - mx, dy = y - my, d = Math.sqrt(dx * dx + dy * dy);
        const t = d < R ? 1 - d / R : 0;
        ctx.fillStyle = t > 0 ? "rgba(224,69,92," + (.2 + t * .65) + ")" : "rgba(27,23,25,.14)";
        ctx.beginPath(); ctx.arc(x, y, 1.3 + t * 3.8, 0, 6.2832); ctx.fill();
      }
    }
  }
  function size(){
    const r = hero.getBoundingClientRect(); if(!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
  }
  function loop(){
    mx += (tx - mx) * .16; my += (ty - my) * .16; draw();
    raf = (Math.abs(tx - mx) > .5 || Math.abs(ty - my) > .5) ? requestAnimationFrame(loop) : 0;
  }
  if("ResizeObserver" in window) new ResizeObserver(size).observe(hero); else addEventListener("resize", size);
  size();
  if(reduceMotion) return;
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    tx = e.clientX - r.left; ty = e.clientY - r.top;
    if(mx < -900){ mx = tx; my = ty; }
    hero.style.setProperty("--mx", ((tx / r.width) * 2 - 1).toFixed(3));
    hero.style.setProperty("--my", ((ty / r.height) * 2 - 1).toFixed(3));
    if(!raf) raf = requestAnimationFrame(loop);
  });
  hero.addEventListener("pointerleave", () => { cancelAnimationFrame(raf); raf = 0; mx = my = tx = ty = -999; hero.style.setProperty("--mx", 0); hero.style.setProperty("--my", 0); draw(); });
})();

/* ---------- Site-wide cursor-reactive dot field ---------- */
(function(){
 const canvas=$("globalDotField");if(!canvas)return;
 const ctx=canvas.getContext("2d");
 let width=0,height=0,dpr=1,px=-1000,py=-1000,targetX=-1000,targetY=-1000,frame=0;
 const spacing=34,radius=155;
 function resize(){
  dpr=Math.min(window.devicePixelRatio||1,2);width=innerWidth;height=innerHeight;
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);draw();
 }
 function draw(){
  ctx.clearRect(0,0,width,height);
  for(let y=spacing/2;y<height;y+=spacing)for(let x=spacing/2;x<width;x+=spacing){
   const distance=Math.hypot(x-px,y-py),strength=distance<radius?1-distance/radius:0;
   ctx.beginPath();ctx.arc(x,y,1.05+strength*3.2,0,Math.PI*2);
   ctx.fillStyle=strength>0?"rgba(224,69,92,"+(.10+strength*.42)+")":"rgba(125,91,115,.10)";ctx.fill();
  }
 }
 function animate(){
  px+=(targetX-px)*.18;py+=(targetY-py)*.18;draw();
  if(Math.abs(targetX-px)>.5||Math.abs(targetY-py)>.5)frame=requestAnimationFrame(animate);else frame=0;
 }
 resize();addEventListener("resize",resize,{passive:true});
 if(reduceMotion||matchMedia("(hover:none)").matches)return;
 addEventListener("pointermove",e=>{targetX=e.clientX;targetY=e.clientY;if(!frame)frame=requestAnimationFrame(animate);},{passive:true});
 addEventListener("pointerleave",()=>{targetX=-1000;targetY=-1000;if(!frame)frame=requestAnimationFrame(animate);});
})();

/* ---------- Scroll-scrubbed statement ---------- */
(function(){
  const el = $("scrubText"); if(!el) return;
  const words = el.textContent.trim().split(/\s+/); el.textContent = "";
  const spans = words.map((w, i) => { const sp = document.createElement("span"); sp.className = "sw"; sp.textContent = w; el.append(sp); if(i < words.length - 1) el.append(document.createTextNode(" ")); return sp; });
  if(reduceMotion){ spans.forEach(sp => sp.classList.add("lit")); return; }
  let ticking = false;
  function update(){
    ticking = false; const r = el.getBoundingClientRect(); if(r.bottom < 0 || r.top > innerHeight) return;
    const p = Math.min(1, Math.max(0, (innerHeight * .82 - r.top) / (r.height + innerHeight * .25)));
    const n = Math.round(p * spans.length); spans.forEach((sp, i) => sp.classList.toggle("lit", i < n));
  }
  addEventListener("scroll", () => { if(!ticking){ ticking = true; requestAnimationFrame(update); } }, {passive:true});
  addEventListener("resize", update); document.addEventListener("pagechange", () => setTimeout(update, 60)); update();
})();

/* ---------- Live clock in the closing section ---------- */
(function(){
  const el = $("liveTime"); if(!el) return;
  const f = () => { el.textContent = new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit", hour12:false}); };
  f(); setInterval(f, 15000);
})();
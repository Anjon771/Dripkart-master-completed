// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Water comes in, the shoe tumbles and the mud washes off, then the machine shakes and the shoe jumps out
  const bu = [...document.querySelectorAll(".bu")], mud = [...$("mud").children];
  function scene(p) {
    const fill = part(p, 0.12, 0.26) - part(p, 0.52, 0.6), a = part(p, 0.24, 0.58) * 26 + part(p, 0.56, 0.8) * part(p, 0.56, 0.8) * 70, fast = p > 0.58 && p < 0.79 ? Math.sin(p * 900) : 0, y = 510 - fill * 190, out = part(p, 0.82, 0.96), go = part(p, 0.24, 0.3) * (1 - part(p, 0.76, 0.8));
    $("mc").setAttribute("transform", `translate(${fast * 7} 0) rotate(${fast * 1.1} 300 580)`); $("dm").setAttribute("transform", `rotate(${a * 40} 300 338)`); $("kn").setAttribute("transform", `rotate(${p * 330})`);
    const w = Math.sin(a * 2) * 13 * fill; $("wt").setAttribute("d", `M120 ${y + w}Q210 ${y - 22 - w} 300 ${y}T480 ${y - w}V520H120Z`);
    $("sho").setAttribute("transform", `translate(${300 + Math.sin(a) * 42 * go} ${388 - (1 - part(p, 0.02, 0.1)) * 330 - go * (50 - Math.cos(a) * 40)}) rotate(${Math.sin(a * 0.9) * 60 * go + (fast ? a * 57 : 0)}) scale(${1 - go * 0.14})`); $("sho").style.opacity = out > 0 ? 0 : 1;
    mud.forEach((m, i) => { m.style.opacity = 1 - part(p, 0.28 + i * 0.03, 0.36 + i * 0.03); });
    bu.forEach((b, i) => { const t = (a * 0.13 + i * 0.37) % 1; b.setAttribute("cx", 170 + ((i * 97) % 260)); b.setAttribute("cy", 480 - t * 230); b.style.opacity = go * fill * (1 - t); });
    $("tm").textContent = p > 0.8 ? "End" : "0:" + String(Math.round(30 - part(p, 0.12, 0.8) * 30)).padStart(2, "0");
    $("out").setAttribute("transform", `translate(300 ${360 - Math.sin(out * Math.PI * 0.75) * 40}) rotate(${-14 * out}) scale(${out})`);
  }
  const AT = [0, 0.24, 0.56, 0.82]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}

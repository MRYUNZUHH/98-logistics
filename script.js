// ===== Owner's WhatsApp number (format 2547XXXXXXXX, no + or spaces) =====
const WHATSAPP_NUMBER = "";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const hasGSAP = typeof window.gsap !== "undefined";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isDesktop = () => innerWidth > 1000;
const BUSES = ["images/bus-red.webp", "images/bus-white.webp", "images/bus-black.webp", "images/bus-pink.webp"];
BUSES.forEach(s => { const i = new Image(); i.src = s; }); // preload

// every bus gets a turn: ticker alternates, small icons rotate
$$(".ticker .bus98").forEach((img, i) => (img.src = BUSES[i % BUSES.length]));
let busTurn = 0;
setInterval(() => {
  busTurn = (busTurn + 1) % BUSES.length;
  $$(".bus98[data-cycle]").forEach(img => {
    img.classList.add("swapping");
    setTimeout(() => { img.src = BUSES[busTurn]; img.classList.remove("swapping"); }, 350);
  });
}, 2600);
document.documentElement.classList.add("js");
if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

/* ---------- preloader ---------- */
function runLoader(done) {
  const loader = $("#loader");
  if (reduce || !hasGSAP) { loader.remove(); document.body.classList.remove("is-loading"); done(); return; }
  const num = $("#loadNum"), counter = { v: 0 };
  const tl = gsap.timeline({ onComplete: () => {
    loader.classList.add("done");
    document.body.classList.remove("is-loading");
    setTimeout(() => loader.remove(), 900);
    done();
  }});
  tl.to(".loader-convoy", { x: () => $(".loader-road").offsetWidth + 20, duration: 1.9, ease: "power2.inOut" }, 0)
    .to(counter, { v: 98, duration: 1.8, ease: "power2.out", onUpdate: () => (num.textContent = Math.round(counter.v)) }, 0)
    .to(".loader-count, .loader-tag", { opacity: 0, y: -20, duration: .3 }, "+=.1");
}

/* ---------- hero intro ---------- */
function heroIn() {
  if (!hasGSAP || reduce) return;
  gsap.from(".h-line", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: .12 });
  gsap.from(".h-anim", { opacity: 0, y: 30, duration: .9, ease: "power3.out", stagger: .1, delay: .25 });
  gsap.from(".hero-98", { opacity: 0, scale: .9, duration: 1.6, ease: "power2.out" });
}

/* ---------- day / night theme ---------- */
const root = document.documentElement, themeBtn = $("#themeBtn");
function themeTitle() {
  const s = window.sun98(new Date()), f = d => d.toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Nairobi" });
  themeBtn.title = `Auto: day mode ${f(s.rise)} to ${f(s.set)} (Nairobi). Click to switch.`;
}
themeBtn.addEventListener("click", () => {
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  try { next === window.autoTheme98() ? sessionStorage.removeItem("theme98") : sessionStorage.setItem("theme98", next); } catch (e) {}
});
setInterval(() => { // follow sunrise / sunset live unless the visitor picked a mode
  let manual = null; try { manual = sessionStorage.getItem("theme98"); } catch (e) {}
  if (!manual) root.dataset.theme = window.autoTheme98();
  themeTitle();
}, 60000);
themeTitle();

/* ---------- nav ---------- */
const nav = $("#nav");
addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 40), { passive: true });
$("#burger").addEventListener("click", () => { $("#burger").classList.toggle("open"); $("#navLinks").classList.toggle("open"); });
$$("#navLinks a").forEach(a => a.addEventListener("click", () => { $("#burger").classList.remove("open"); $("#navLinks").classList.remove("open"); }));

/* ---------- counters ---------- */
$$("[data-count]").forEach(el => {
  const end = +el.dataset.count, suf = el.dataset.suffix || "";
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    if (!hasGSAP || reduce) { el.textContent = end + suf; return; }
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v) + suf) });
  }, { threshold: .6 });
  io.observe(el);
});

/* ---------- scroll reveals ---------- */
function reveals() {
  const sel = ".section-head, .svc-list li, .ticks li, .xp-copy, .xp-grid img, .crew figure, .fam-copy, .fam-imgs img, .stat, .route-map, .booker-main, .ticket, .footer-big span";
  if (!hasGSAP || reduce || !window.ScrollTrigger) return;
  $$(sel).forEach(el => el.classList.add("rv"));
  ScrollTrigger.batch(".rv", {
    start: "top 88%",
    onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: .9, ease: "power3.out", stagger: .08, overwrite: true })
  });
  // parallax on big images
  $$(".airport-img img, .fam-imgs img").forEach(img => {
    gsap.fromTo(img, { scale: 1.15, yPercent: -6 }, { scale: 1.15, yPercent: 6, ease: "none", scrollTrigger: { trigger: img, scrub: true } });
  });
  gsap.to(".hero-98", { yPercent: 25, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
}

/* ---------- fleet horizontal scroll ---------- */
function fleetScroll() {
  if (!hasGSAP || !window.ScrollTrigger || reduce) return;
  const mm = gsap.matchMedia();
  mm.add("(min-width: 1001px)", () => {
    const track = $("#fleetTrack");
    const dist = () => track.scrollWidth - innerWidth;
    gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: ".fleet", pin: ".fleet-pin", start: "top top", end: () => "+=" + dist(), scrub: .6, invalidateOnRefresh: true }
    });
  });
}

/* ---------- services hover image ---------- */
const float = $("#svcFloat"), floatImg = $("img", float);
let fx = 0, fy = 0, tx = 0, ty = 0;
$$("#svcList li").forEach(li => {
  li.addEventListener("mouseenter", () => { floatImg.src = li.dataset.img; float.classList.add("show"); });
  li.addEventListener("mouseleave", () => float.classList.remove("show"));
  li.addEventListener("click", () => { preset({ service: li.dataset.service }); $("#book").scrollIntoView({ behavior: "smooth" }); });
});
addEventListener("mousemove", e => { tx = e.clientX + 170; ty = e.clientY; });
(function loop() { fx += (tx - fx) * .12; fy += (ty - fy) * .12; float.style.left = fx + "px"; float.style.top = fy + "px"; requestAnimationFrame(loop); })();

/* ---------- route bus along path ---------- */
(function routeBus() {
  const path = $("#routePath"), svg = $(".route-svg"), bus = $(".route-bus"), map = $(".route-map");
  if (!path) return;
  const len = path.getTotalLength();
  let t = 0, lap = 0, visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(map);
  function frame() {
    // one-way run CBD -> Rongai, fade out, start again (bus always faces forward)
    if (visible && !reduce) { t += 0.0018; if (t > 1.08) { t = -0.04; lap = (lap + 1) % BUSES.length; $("#routeBusImg").src = BUSES[lap]; } }
    const tt = Math.min(Math.max(t, 0), 1);
    bus.style.opacity = t < 0 || t > 1 ? 0 : 1;
    const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), mr = map.getBoundingClientRect();
    const sx = r.width / vb.width, sy = r.height / vb.height;
    const p = path.getPointAtLength(tt * len), p2 = path.getPointAtLength(Math.min(tt * len + 2, len));
    const p0 = path.getPointAtLength(Math.max(tt * len - 2, 0));
    const ang = Math.atan2((p2.y - p0.y) * sy, (p2.x - p0.x) * sx) * 180 / Math.PI * 0.5;
    const x = r.left - mr.left + p.x * sx - bus.offsetWidth / 2;
    const y = r.top - mr.top + p.y * sy - bus.offsetHeight + 10;
    bus.style.transform = `translate(${x}px, ${y}px) rotate(${ang}deg)`;
    requestAnimationFrame(frame);
  }
  frame();
})();

/* ---------- booking ---------- */
const form = $("#bookForm"), steps = $$(".step", form), labels = $$(".progress-steps li");
const nextBtn = $("#nextBtn"), prevBtn = $("#prevBtn"), err = $("#formError");
let cur = 0;

function showStep(i) {
  cur = i;
  steps.forEach((s, k) => s.classList.toggle("active", k === i));
  labels.forEach((l, k) => l.classList.toggle("active", k <= i));
  const pct = (i / (steps.length - 1)) * 100;
  $("#progFill").style.width = pct + "%";
  $("#progBus").style.left = `calc(${pct}% - ${pct / 100 * $("#progBus").offsetWidth}px)`;
  $("#progBusImg").src = BUSES[i % BUSES.length];
  prevBtn.style.visibility = i ? "visible" : "hidden";
  nextBtn.textContent = i === steps.length - 1 ? "Send on WhatsApp" : "Next";
  err.textContent = "";
}

function validStep(i) {
  const s = steps[i];
  const radios = $$("input[type=radio][required]", s);
  for (const r of radios) if (!form.querySelector(`input[name="${r.name}"]:checked`)) { err.textContent = i === 0 ? "Pick a service to continue." : "Pick a ride, or choose any available."; return false; }
  let ok = true;
  $$("input:not([type=radio]), textarea", s).forEach(inp => {
    const bad = !inp.checkValidity();
    inp.classList.toggle("invalid", bad);
    if (bad) ok = false;
  });
  if (!ok) err.textContent = i === 3 ? "Add your name and a valid Kenyan phone number (07XX or 01XX)." : "Fill in the highlighted fields.";
  return ok;
}

nextBtn.addEventListener("click", () => {
  if (!validStep(cur)) return;
  if (cur < steps.length - 1) { showStep(cur + 1); return; }
  send();
});
prevBtn.addEventListener("click", () => showStep(Math.max(0, cur - 1)));
// auto-advance on radio choice for steps 1 & 2
$$(".choice input", form).forEach(r => r.addEventListener("change", () => { updateSummary(); setTimeout(() => { if (cur < 2) showStep(cur + 1); }, 280); }));

// steppers
$$("[data-step-btn]").forEach(b => b.addEventListener("click", () => {
  const inp = form.elements[b.dataset.stepBtn];
  inp.value = Math.min(+inp.max, Math.max(+inp.min, (+inp.value || 0) + +b.dataset.d));
  updateSummary();
}));

// date min = today
const today = new Date().toISOString().slice(0, 10);
$$("input[type=date]").forEach(d => (d.min = today));

function fmtDate(d) {
  if (!d) return "";
  return new Date(d + "T00:00").toLocaleDateString("en-KE", { weekday: "short", day: "numeric", month: "short" });
}
function updateSummary() {
  const f = form.elements;
  const set = (k, v) => { const el = $(`[data-sum="${k}"]`); if (el.textContent !== v) { el.textContent = v; el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 500); } };
  set("service", f.service.value || "—");
  set("bus", f.bus.value || "—");
  set("trip", f.trip.value);
  set("when", f.date.value ? fmtDate(f.date.value) + (f.time.value ? ", " + f.time.value : "") : "—");
  set("from", f.from.value || "—");
  set("to", f.to.value || "—");
  set("group", `${f.pax.value || 0} people · ${f.buses.value || 1} bus${+f.buses.value > 1 ? "es" : ""}`);
}
form.addEventListener("input", updateSummary);

function preset({ service, bus, date, pax }) {
  if (service) { const r = form.querySelector(`input[name=service][value="${service}"]`); if (r) r.checked = true; }
  if (bus) { const r = form.querySelector(`input[name=bus][value="${bus}"]`); if (r) r.checked = true; }
  if (date) form.elements.date.value = date;
  if (pax) form.elements.pax.value = pax;
  updateSummary();
  const first = !form.elements.service.value ? 0 : !form.elements.bus.value ? 1 : 2;
  showStep(first);
}
$$("[data-service]").forEach(a => a.addEventListener("click", () => preset({ service: a.dataset.service })));
$$("[data-bus]").forEach(a => a.addEventListener("click", () => preset({ bus: a.dataset.bus })));

$("#quickBook").addEventListener("submit", e => {
  e.preventDefault();
  const q = new FormData(e.target);
  preset({ service: q.get("service"), date: q.get("date"), pax: q.get("pax") });
  $("#book").scrollIntoView({ behavior: "smooth" });
});

function send() {
  const f = form.elements;
  const msg = [
    "Hi 98 Logistics, I'd like to book a ride.",
    "",
    `Service: ${f.service.value}`,
    `Ride: ${f.bus.value}`,
    `Trip: ${f.trip.value}`,
    `Date: ${fmtDate(f.date.value)}, ${f.time.value}`,
    `Pickup: ${f.from.value}`,
    `Drop-off: ${f.to.value}`,
    `Group: ${f.pax.value} people, ${f.buses.value} bus(es)`,
    `Name: ${f.name.value}`,
    `Phone: ${f.phone.value}`,
    f.notes.value ? `Notes: ${f.notes.value}` : ""
  ].filter(Boolean).join("\n");
  const base = WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}` : "https://wa.me/";
  window.open(`${base}?text=${encodeURIComponent(msg)}`, "_blank");
}

showStep(0);
updateSummary();
$("#yr").textContent = new Date().getFullYear();

/* ---------- keep scroll animations measured correctly ---------- */
function refreshST() { if (window.ScrollTrigger) ScrollTrigger.refresh(); }
let rT;
const queueRefresh = () => { clearTimeout(rT); rT = setTimeout(refreshST, 150); };
addEventListener("load", queueRefresh);
if (document.fonts) document.fonts.ready.then(queueRefresh);
$$("img").forEach(img => { if (!img.complete) img.addEventListener("load", queueRefresh, { once: true }); });
if ("ResizeObserver" in window) {
  let lastH = 0;
  new ResizeObserver(() => { const h = document.body.scrollHeight; if (Math.abs(h - lastH) > 2) { lastH = h; queueRefresh(); } }).observe(document.body);
}

/* ---------- start ---------- */
runLoader(() => { heroIn(); reveals(); fleetScroll(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });

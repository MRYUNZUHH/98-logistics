// ====== SET THE OWNER'S WHATSAPP NUMBER HERE (format: 2547XXXXXXXX, no + or spaces) ======
const WHATSAPP_NUMBER = ""; // e.g. "254712345678"

// mobile menu
const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");
burger.addEventListener("click", () => {
  burger.classList.toggle("open");
  navLinks.classList.toggle("open");
});
navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  burger.classList.remove("open");
  navLinks.classList.remove("open");
}));

// reveal on scroll
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal, .bus, .svc, .crew figure, .step-list li, .masonry img").forEach(el => {
  el.classList.add("reveal");
  io.observe(el);
});

// "Book an airport transfer" preselects the form
document.querySelectorAll("[data-type]").forEach(b => b.addEventListener("click", () => {
  document.getElementById("typeSelect").value = b.dataset.type;
}));

// count-up stat
document.querySelectorAll("[data-count]").forEach(el => {
  const target = +el.dataset.count;
  const obs = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    let n = 0;
    const step = () => { n += Math.ceil(target / 40); el.textContent = Math.min(n, target); if (n < target) requestAnimationFrame(step); };
    step(); obs.disconnect();
  });
  obs.observe(el);
});

// gallery lightbox
const lb = document.createElement("div");
lb.className = "lightbox";
lb.innerHTML = "<img alt='' />";
document.body.appendChild(lb);
document.querySelectorAll(".masonry img").forEach(img => img.addEventListener("click", () => {
  lb.firstChild.src = img.src;
  lb.classList.add("show");
}));
lb.addEventListener("click", () => lb.classList.remove("show"));

// booking form -> WhatsApp
document.getElementById("bookForm").addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  const msg =
`Hey 98 Logistics! 🚌 I'd like to book the ride.

Name: ${d.name}
Event: ${d.type}
Date: ${d.date}
Passengers: ${d.pax}
Pickup: ${d.from}
Destination: ${d.to}
Notes: ${d.notes || "-"}`;
  const url = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`
    : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
});

document.getElementById("yr").textContent = new Date().getFullYear();

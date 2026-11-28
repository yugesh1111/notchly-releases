window.NOTCHLY_MEDIA = {"01-live-activities-take-turns": {"mp4": "https://video.wixstatic.com/video/1400c2_a4a693c48ffa49438973b0e6a5fdde00/file", "jpg": "https://static.wixstatic.com/media/1400c2_a25a28f94a2b469b9f39c6a60ba17061~mv2.jpg"}, "02-hover-to-open": {"mp4": "https://video.wixstatic.com/video/1400c2_0f0361e84fa542ed80b78d8113677ac5/file", "jpg": "https://static.wixstatic.com/media/1400c2_3e1a76648e6f442b9712ab43c4f792ac~mv2.jpg"}, "04-media-controls": {"mp4": "https://video.wixstatic.com/video/1400c2_2a489d4b9e6e451d840e451ec49e1183/file", "jpg": "https://static.wixstatic.com/media/1400c2_bc98448e62074eb38ebdbebc62fb2216~mv2.jpg"}, "07-download-to-shelf": {"mp4": "https://video.wixstatic.com/video/1400c2_fa603c546d85482d96cfb9b70261152a/file", "jpg": "https://static.wixstatic.com/media/1400c2_768ddbe9dd7a4b83aec0c32dd82dc1a2~mv2.jpg"}, "08-command-bar": {"mp4": "https://video.wixstatic.com/video/1400c2_7549598894714e85b27894f1f3868748/file", "jpg": "https://static.wixstatic.com/media/1400c2_08c3605bda2b43ca99dd9476cd303b71~mv2.jpg"}, "16-tools-clipboard-notes-focus-system": {"mp4": "https://video.wixstatic.com/video/1400c2_7b4b6892445f4fe8ba93cb06594925b9/file", "jpg": "https://static.wixstatic.com/media/1400c2_884fab8961154e43a00bda0e05fbce8c~mv2.jpg"}, "17-pin-open": {"mp4": "https://video.wixstatic.com/video/1400c2_b9cdc87490dc42408eb76fba8a905a88/file", "jpg": "https://static.wixstatic.com/media/1400c2_6e25fec7c2034ec580d1468740e20a2f~mv2.jpg"}};
// Links in one place. Switch CHECKOUT to the live link when the store goes live.
const SITE = {
  CHECKOUT: "https://test.checkout.dodopayments.com/buy/pdt_0Nsw8G8fatoTYd50nWZZF?quantity=1",
  PORTAL: "https://customer.dodopayments.com/login/bus_0Nsw7aLVDO3dOWrxyHWXM",
  CONTACT: "https://github.com/yugesh1111/notchly-releases/issues/new",
};

document.querySelectorAll("[data-buy]").forEach(a => { a.href = SITE.CHECKOUT; });
document.querySelectorAll("[data-portal]").forEach(a => { a.href = SITE.PORTAL; a.target = "_blank"; a.rel = "noopener"; });
document.querySelectorAll("[data-contact]").forEach(a => { a.href = SITE.CONTACT; });

// ---- Light / dark theme ----
(function () {
  const root = document.documentElement;
  const btn = document.getElementById("theme-toggle");
  const save = t => { try { localStorage.setItem("notchly-theme", t); } catch (e) {} };
  if (!root.getAttribute("data-theme")) {
    const sys = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    root.setAttribute("data-theme", sys);
  }
  if (btn) btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next); save(next);
  });
})();

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = matchMedia("(hover: hover)").matches;
const hint = document.querySelector(".hint");
if (hint && !canHover) hint.lastChild.textContent = " Try it: tap the notch at the top of this page";

// ---- The notch: hover to open on a Mac, tap on a phone, Esc to close ----
const notch = document.getElementById("notch");
if (notch) {
let closeTimer;
function setOpen(open) {
  notch.classList.toggle("open", open);
  notch.setAttribute("aria-expanded", String(open));
  notch.setAttribute("aria-label", open ? "Notchly demo. Close the notch" : "Notchly demo. Open the notch");
}
if (canHover) {
  notch.addEventListener("mouseenter", () => { clearTimeout(closeTimer); setOpen(true); });
  notch.addEventListener("mouseleave", () => { closeTimer = setTimeout(() => setOpen(false), 250); });
}
notch.addEventListener("click", () => { if (!canHover) setOpen(!notch.classList.contains("open")); });
notch.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(!notch.classList.contains("open")); }
  if (e.key === "Escape") setOpen(false);
});
document.addEventListener("click", e => { if (!notch.contains(e.target)) setOpen(false); });

// One hello on load: the notch opens once so people see it's alive.
if (!reduced) {
  setTimeout(() => {
    if (notch.matches(":hover")) return;
    setOpen(true);
    closeTimer = setTimeout(() => { if (!notch.matches(":hover")) setOpen(false); }, 2600);
  }, 900);
}
}

// ---- Feature tour ----
const tourVideo = document.getElementById("tour-video");
const tabs = [...document.querySelectorAll(".tour-list [role=tab]")];
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => select(i));
  tab.addEventListener("keydown", e => {
    const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (d) { e.preventDefault(); const n = (i + d + tabs.length) % tabs.length; select(n); tabs[n].focus(); }
  });
});
function select(i) {
  tabs.forEach((t, j) => t.setAttribute("aria-selected", String(i === j)));
  const name = tabs[i].dataset.video;
  const m = (window.NOTCHLY_MEDIA || {})[name] || {};
  tourVideo.poster = m.jpg || `assets/${name}.jpg`;
  tourVideo.src = m.mp4 || `assets/${name}.mp4`;
  if (!reduced) tourVideo.play().catch(() => {});
}

// ---- Command bar examples ----
const chips = [...document.querySelectorAll("#chips button")];
const qEl = document.getElementById("cmd-text"), aEl = document.getElementById("cmd-result"), hEl = document.getElementById("cmd-hint");
let typing;
chips.forEach(chip => chip.addEventListener("click", () => {
  chips.forEach(c => c.setAttribute("aria-pressed", String(c === chip)));
  clearInterval(typing);
  const q = chip.dataset.q;
  aEl.textContent = chip.dataset.a; hEl.textContent = chip.dataset.h;
  if (reduced) { qEl.textContent = q; return; }
  let n = 0; qEl.textContent = "";
  typing = setInterval(() => { qEl.textContent = q.slice(0, ++n); if (n >= q.length) clearInterval(typing); }, 35);
}));

// Videos pause for people who asked for less motion.
if (reduced) document.querySelectorAll("video").forEach(v => { v.removeAttribute("autoplay"); v.pause(); v.controls = true; });

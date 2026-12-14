/* ========= CONFIGURAÇÃO ========= */
// WhatsApp em formato internacional, só dígitos. Se ficar vazio, os botões levam à seção de orçamento.
const WHATSAPP_NUMBER = "5527981558853";
const WHATSAPP_MESSAGE = "Olá! Vim pelo site e gostaria de solicitar um orçamento de camisas.";

// Fotos do portfólio (arquivos em assets/images/portfolio/). Adicione novos nomes aqui.
const PORTFOLIO = [
  { file: "camisa-01-frente.jpg", alt: "Camisa off-white com a palavra JESUS estampada na frente, produzida pela 2D Estamparia" },
  { file: "camisa-01-costas.jpg", alt: "Costas da camisa com a estampa JESUS IS ENOUGH, produzida pela 2D Estamparia" },
  { file: "camisa-02-frente.jpg", alt: "Camisa off-white com a estampa JESUS com coroa na frente, produzida pela 2D Estamparia" },
  { file: "camisa-02-costas.jpg", alt: "Costas da camisa com a estampa JESUS IS KING, produzida pela 2D Estamparia" },
  { file: "abada-01-frente.jpg", alt: "Frente do abadá colorido do Bloco do Resenha para o Carnaval, produzido pela 2D Estamparia" },
  { file: "abada-01-costas.jpg", alt: "Costas do abadá do Bloco do Resenha com a estampa Bora Curtir!, produzido pela 2D Estamparia" },
];

/* WhatsApp */
if (WHATSAPP_NUMBER) {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
  document.querySelectorAll("[data-whatsapp]").forEach(a => { a.href = url; a.target = "_blank"; a.rel = "noopener"; });
}

/* Header: fundo com blur ao rolar */
const nav = document.getElementById("nav");
const onScroll = () => nav.classList.toggle("scrolled", scrollY > 40);
onScroll(); addEventListener("scroll", onScroll, { passive: true });

/* Menu mobile */
const toggle = document.getElementById("toggle"), menu = document.getElementById("menu");
const setMenu = open => { menu.classList.toggle("open", open); toggle.setAttribute("aria-expanded", open); };
toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });

/* Link ativo conforme a seção */
const links = [...menu.querySelectorAll("a:not(.btn)")];
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
links.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });

/* Carrossel + lightbox */
const track = document.getElementById("track");
const lightbox = document.getElementById("lightbox"), lbImg = lightbox.querySelector("img");
PORTFOLIO.forEach((p, i) => {
  const b = document.createElement("button");
  b.className = "slide"; b.setAttribute("aria-label", `Ampliar projeto ${i + 1}`);
  b.innerHTML = `<img src="assets/images/portfolio/${p.file}" alt="${p.alt}" loading="lazy">`;
  b.onclick = () => { lbImg.src = b.firstElementChild.src; lbImg.alt = p.alt; lightbox.hidden = false; };
  track.appendChild(b);
});
track.insertAdjacentHTML("beforeend", `<div class="slide slide--cta"><h3>O próximo projeto pode ser o seu.</h3><a href="#orcamento" class="btn btn--white" data-whatsapp>Solicitar orçamento</a></div>`);
if (WHATSAPP_NUMBER) { const c = track.querySelector("[data-whatsapp]"); c.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`; c.target = "_blank"; c.rel = "noopener"; }
const step = () => track.querySelector(".slide").getBoundingClientRect().width + 19;
document.querySelector(".car-btn--prev").onclick = () => track.scrollBy({ left: -step() });
document.querySelector(".car-btn--next").onclick = () => track.scrollBy({ left: step() });
lightbox.onclick = () => (lightbox.hidden = true);
addEventListener("keydown", e => { if (e.key === "Escape") { lightbox.hidden = true; setMenu(false); } });

/* Primeira tela: clique/toque na camisa passa para o próximo projeto */
const heroSlides = document.getElementById("heroSlides");
const heroImgs = [...heroSlides.querySelectorAll("img")];
const heroDots = [...document.querySelectorAll("#heroDots button")];
let heroIdx = 0;
const showHero = i => {
  heroIdx = (i + heroImgs.length) % heroImgs.length;
  heroImgs.forEach((im, n) => { im.classList.toggle("on", n === heroIdx); if (n === heroIdx) im.loading = "eager"; });
  heroDots.forEach((d, n) => d.classList.toggle("on", n === heroIdx));
};
heroSlides.addEventListener("click", () => showHero(heroIdx + 1));
heroSlides.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showHero(heroIdx + 1); } });
heroDots.forEach((d, n) => d.addEventListener("click", () => showHero(n)));

/* Entrada das seções ao rolar */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

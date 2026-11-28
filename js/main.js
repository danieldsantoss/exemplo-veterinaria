/* ===== Links da clínica (troque aqui para cada cliente) ===== */
const CONFIG = {
  whatsapp: "5541900000000",
  instagram: "https://www.instagram.com/",
  mensagem: "Olá! Vi o site e quero agendar uma consulta para o meu pet.",
};
const linkZap = (t) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}`;
const aplicarLinks = () => {
  document.querySelectorAll('[data-link="whatsapp"]').forEach((a) => (a.href = linkZap(CONFIG.mensagem)));
  document.querySelectorAll('[data-link="instagram"]').forEach((a) => (a.href = CONFIG.instagram));
};
aplicarLinks();
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ===== Conteúdo editável pelo painel (conteudo.json, editado no Pages CMS) =====
   Se o arquivo não carregar, o site continua com o que está no HTML. */
const caminho = (p) => String(p || "").replace(/^\/+/, ""); // o painel salva "/img/x.jpg"; o site usa "img/x.jpg"
const escapar = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
fetch("conteudo.json", { cache: "no-store" })
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .then((c) => {
    document.querySelectorAll("[data-campo]").forEach((el) => { if (c[el.dataset.campo]) el.textContent = c[el.dataset.campo]; });
    document.querySelectorAll("[data-foto-campo]").forEach((img) => { if (c[img.dataset.fotoCampo]) img.src = caminho(c[img.dataset.fotoCampo]); });
    if (Array.isArray(c.pacientes) && c.pacientes.length) {
      document.getElementById("listaPacientes").innerHTML = c.pacientes
        .filter((p) => p.foto)
        .map((p) => `<figure class="paciente"><img src="${escapar(caminho(p.foto))}" alt="${escapar(p.descricao || p.nome)}" loading="lazy" /><span class="nome">${escapar(p.nome)}</span></figure>`)
        .join("");
    }
    if (c.whatsapp) CONFIG.whatsapp = String(c.whatsapp).replace(/\D/g, "");
    if (c.instagram) CONFIG.instagram = c.instagram;
    aplicarLinks();
  })
  .catch(() => {});

/* ===== Topo e menu do celular ===== */
const header = document.getElementById("header");
addEventListener("scroll", () => header.classList.toggle("rolado", scrollY > 10), { passive: true });
const menu = document.getElementById("menu");
const menuBotao = document.getElementById("menuBotao");
const fecharMenu = () => {
  menu.classList.remove("aberto");
  document.body.classList.remove("menu-aberto");
  document.body.style.overflow = "";
  menuBotao.setAttribute("aria-expanded", "false");
  menuBotao.setAttribute("aria-label", "Abrir menu");
};
menuBotao.addEventListener("click", () => {
  if (menu.classList.contains("aberto")) return fecharMenu();
  menu.classList.add("aberto");
  document.body.classList.add("menu-aberto");
  document.body.style.overflow = "hidden";
  menuBotao.setAttribute("aria-expanded", "true");
  menuBotao.setAttribute("aria-label", "Fechar menu");
});
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", fecharMenu));

/* ===== Cachorro: os olhos seguem o mouse ===== */
const cao = document.getElementById("caoEspia");
const pupilas = cao.querySelectorAll(".pupila");
addEventListener("pointermove", (e) => {
  if (semMovimento) return;
  pupilas.forEach((p) => {
    const r = p.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const ang = Math.atan2(dy, dx);
    const dist = Math.min(4, Math.hypot(dx, dy) / 40);
    p.style.transform = `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px)`;
  });
});
cao.addEventListener("click", () => {
  cao.animate([{ transform: "translateY(0)" }, { transform: "translateY(-22px)" }, { transform: "translateY(0)" }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
});

/* ===== Patinhas que seguem o mouse no topo ===== */
const tela = document.getElementById("patinhas");
const hero = tela.parentElement;
const ctx = tela.getContext("2d");
let patas = [];
let ultimo = { x: 0, y: 0 };
let lado = 1;
const ajustar = () => {
  tela.width = hero.offsetWidth * devicePixelRatio;
  tela.height = hero.offsetHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
};
ajustar();
addEventListener("resize", ajustar);
const desenharPata = (x, y, ang, alfa) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang + Math.PI / 2);
  ctx.fillStyle = `rgba(239,123,92,${alfa})`;
  ctx.beginPath(); ctx.ellipse(0, 3, 5, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  [[-6, -3], [-2.2, -7], [2.2, -7], [6, -3]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(dx, dy, 2, 0, Math.PI * 2); ctx.fill(); });
  ctx.restore();
};
hero.addEventListener("pointermove", (e) => {
  if (semMovimento || e.pointerType !== "mouse") return;
  const r = hero.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  const d = Math.hypot(x - ultimo.x, y - ultimo.y);
  if (d < 46) return;
  const ang = Math.atan2(y - ultimo.y, x - ultimo.x);
  lado *= -1;
  patas.push({ x: x + Math.cos(ang + Math.PI / 2) * 7 * lado, y: y + Math.sin(ang + Math.PI / 2) * 7 * lado, ang, vida: 1 });
  ultimo = { x, y };
  if (patas.length > 24) patas.shift();
});
const loop = () => {
  ctx.clearRect(0, 0, tela.width, tela.height);
  patas.forEach((p) => { p.vida -= 0.012; if (p.vida > 0) desenharPata(p.x, p.y, p.ang, p.vida * 0.35); });
  patas = patas.filter((p) => p.vida > 0);
  requestAnimationFrame(loop);
};
if (!semMovimento) loop();

/* ===== Cão ou gato ===== */
const troca = document.querySelector(".troca");
document.querySelectorAll(".troca-op").forEach((b) => {
  b.addEventListener("click", () => {
    const esp = b.dataset.especie;
    troca.classList.toggle("gato", esp === "gato");
    document.querySelectorAll(".troca-op").forEach((x) => {
      x.classList.toggle("ativo", x === b);
      x.setAttribute("aria-selected", x === b);
    });
    document.querySelectorAll("[data-painel]").forEach((p) => (p.hidden = p.dataset.painel !== esp));
    document.querySelectorAll("[data-foto]").forEach((f) => f.classList.toggle("ativo", f.dataset.foto === esp));
  });
});

/* ===== Calculadora de idade =====
   Cães: tabela por porte (aproximação usada em clínicas). Gatos: 15, 24 e +4 por ano. */
const calc = document.getElementById("calc");
const num = document.getElementById("resultadoNum");
const fase = document.getElementById("resultadoFase");
const circulo = num.parentElement;
const idadeTexto = document.getElementById("idadeTexto");
const idadeHumana = (esp, porte, a) => {
  if (esp === "gato") return a === 1 ? 15 : a === 2 ? 24 : 24 + (a - 2) * 4;
  const extra = { p: 4, m: 5, g: 7 }[porte];
  return a === 1 ? 15 : a === 2 ? 24 : 24 + (a - 2) * extra;
};
const faseDe = (h) =>
  h < 20 ? "Filhote: vacinas e vermífugo são a prioridade." :
  h < 50 ? "Adulto: hora de manter o check-up em dia." :
  h < 70 ? "Maduro: check-up duas vezes por ano é o ideal." :
  "Idoso: exames de rotina ajudam a viver mais e melhor.";
const atualizar = () => {
  const d = new FormData(calc);
  const esp = d.get("especie");
  const a = Number(d.get("anos"));
  calc.querySelector(".calc-porte").classList.toggle("escondido", esp === "gato");
  idadeTexto.textContent = a === 1 ? "1 ano" : `${a} anos`;
  const h = idadeHumana(esp, d.get("porte"), a);
  num.textContent = h;
  num.classList.remove("pula"); void num.offsetWidth; num.classList.add("pula");
  circulo.style.setProperty("--p", Math.min(100, (h / 110) * 100) + "%");
  fase.textContent = faseDe(h);
};
calc.addEventListener("input", atualizar);
atualizar();

/* ===== Números que sobem ===== */
const contar = (el) => {
  const alvo = Number(el.dataset.contar);
  const suf = el.dataset.sufixo || "";
  const mais = el.hasAttribute("data-mais") ? "+" : "";
  const t0 = performance.now();
  const passo = (t) => {
    const p = Math.min((t - t0) / 1600, 1);
    el.textContent = mais + Math.round(alvo * (1 - Math.pow(1 - p, 3))).toLocaleString("pt-BR") + suf;
    if (p < 1) requestAnimationFrame(passo);
  };
  semMovimento ? (el.textContent = mais + alvo.toLocaleString("pt-BR") + suf) : requestAnimationFrame(passo);
};
const obs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { contar(e.target); obs.unobserve(e.target); } }), { threshold: 0.6 });
document.querySelectorAll("[data-contar]").forEach((el) => obs.observe(el));

/* ===== Avaliações: setas ===== */
const lista = document.getElementById("avaliacoes-lista");
const passoAval = () => lista.querySelector(".avaliacao").offsetWidth + 18;
document.getElementById("avalAnt").addEventListener("click", () => lista.scrollBy({ left: -passoAval() }));
document.getElementById("avalProx").addEventListener("click", () => {
  const fim = lista.scrollLeft + lista.clientWidth >= lista.scrollWidth - 5;
  fim ? lista.scrollTo({ left: 0 }) : lista.scrollBy({ left: passoAval() });
});

/* ===== Agendamento pelo WhatsApp ===== */
const form = document.getElementById("formContato");
const aviso = document.getElementById("formAviso");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(form);
  if (!d.get("nome").trim() || !d.get("pet").trim()) {
    aviso.textContent = "Preencha o seu nome e o nome do pet.";
    return;
  }
  const texto = [
    `Olá! Meu nome é ${d.get("nome").trim()}.`,
    `Quero agendar ${d.get("servico").toLowerCase()} para ${d.get("pet").trim()} (${d.get("especie").toLowerCase()}).`,
    d.get("quando").trim() && `Melhor horário: ${d.get("quando").trim()}`,
  ].filter(Boolean).join("\n");
  aviso.textContent = "Abrindo o WhatsApp...";
  window.open(linkZap(texto), "_blank", "noopener");
});

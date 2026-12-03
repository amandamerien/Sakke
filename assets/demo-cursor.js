/*
  Cursor de demonstração das telas de fluxo (Login, Esqueci a senha).
  Só é usado quando a tela está dentro do menu (iframe): um cursor vai até
  cada campo, clica e digita, para mostrar o fluxo funcionando.
  Uso:
    const c = DemoCursor();
    await c.show(); await c.moveTo(input); await c.click(input); await c.type(input, "texto");
*/
window.DemoCursor = function DemoCursor() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  if (!document.getElementById("demo-cursor-css")) {
    const css = document.createElement("style");
    css.id = "demo-cursor-css";
    css.textContent =
      ".demo-cursor{position:fixed;left:0;top:0;z-index:50;pointer-events:none;opacity:0;filter:drop-shadow(0 2px 4px rgba(0,0,0,.45))}" +
      ".demo-cursor svg{display:block;position:relative;z-index:1}" +
      ".demo-click{position:absolute;left:-19px;top:-19px;width:44px;height:44px;border-radius:50%;border:2px solid #be93e4;background:rgba(190,147,228,.25);opacity:0}";
    document.head.appendChild(css);
  }
  const cur = document.createElement("div");
  cur.className = "demo-cursor";
  cur.setAttribute("aria-hidden", "true");
  // seta grande: dentro do menu a tela aparece reduzida
  cur.innerHTML = '<span class="demo-click"></span><svg width="34" height="40" viewBox="0 0 22 26"><path d="M2 2v19.5l5.2-5 3.4 7.6 3.6-1.6-3.3-7.4H18L2 2Z" fill="#fff" stroke="#121113" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  document.body.appendChild(cur);

  const TIP = 3; // a ponta da seta fica a ~3px do canto do desenho
  const T = (p, s = 1) => `translate(${p[0] - TIP}px, ${p[1] - TIP}px) scale(${s})`;
  let pos = [innerWidth * 0.72, innerHeight * 0.82];
  cur.style.transform = T(pos);

  return {
    async show() {
      await cur.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 400, fill: "forwards" }).finished;
    },
    // leva a ponta da seta até o elemento (campos: um pouco à direita do texto; botões: centro)
    async moveTo(el, where = "auto") {
      const r = el.getBoundingClientRect();
      const center = where === "center" || el.tagName === "BUTTON";
      const to = [center ? r.left + r.width / 2 : r.left + r.width * 0.62, r.top + r.height / 2];
      const d = Math.hypot(to[0] - pos[0], to[1] - pos[1]);
      await cur.animate([{ transform: T(pos), opacity: 1 }, { transform: T(to), opacity: 1 }],
        { duration: Math.min(1300, 500 + d * 1.4), easing: "cubic-bezier(.45,.05,.25,1)", fill: "forwards" }).finished;
      pos = to;
      await wait(250);
    },
    // clique: a seta afunda e um círculo lilac se abre na ponta
    async click(el) {
      cur.animate([{ transform: T(pos), opacity: 1 }, { transform: T(pos, 0.8), opacity: 1, offset: 0.4 }, { transform: T(pos), opacity: 1 }],
        { duration: 320, easing: "ease-out", fill: "forwards" });
      cur.querySelector(".demo-click").animate([{ transform: "scale(.2)", opacity: 0.9 }, { transform: "scale(1.8)", opacity: 0 }],
        { duration: 650, easing: "ease-out" });
      await wait(130);
      if (el.tagName === "INPUT") el.focus({ preventScroll: true }); else el.click();
      await wait(250);
    },
    async type(input, text) {
      input.focus({ preventScroll: true });
      for (let i = 1; i <= text.length; i++) {
        input.value = text.slice(0, i);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        await wait(input.type === "password" ? 70 : 45 + Math.random() * 40);
      }
      await wait(300);
    },
    wait,
    async hide() {
      await cur.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" }).finished;
      cur.remove();
    },
  };
};
// só anima dentro do menu e para quem não pediu menos movimento
window.DemoCursor.enabled = () => window.parent !== window && !matchMedia("(prefers-reduced-motion: reduce)").matches;
// loop: espera um pouco, volta o destaque do menu para a etapa 01 e recomeça a tela do zero
// (page: outra tela do mesmo fluxo, ex. voltar do código para o cadastro)
window.DemoCursor.restart = (first, delay = 1800, page) => setTimeout(() => {
  window.parent.postMessage({ sekkeFlow: first }, "*");
  location.replace((page || location.pathname) + "?estado=" + first + (window.SekkeTema ? "&tema=" + SekkeTema.get() : ""));
}, delay);
// espera a tela estar visível (no menu, os fluxos escondidos têm tamanho zero)
window.DemoCursor.whenVisible = () => new Promise((res) => {
  const ok = () => innerWidth > 0 && innerHeight > 0 && document.body.getBoundingClientRect().width > 0;
  if (ok()) return res();
  const t = setInterval(() => { if (ok()) { clearInterval(t); setTimeout(res, 300); } }, 200);
});

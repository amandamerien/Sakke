/*
  Tema claro/escuro das telas da Sekke (Login, Esqueci a senha, Cadastro…).
  As cores do modo claro são as da coleção "Sekke · Tema" do Figma (modo Light).
  - Lê o tema de ?tema=light|dark, depois do que ficou salvo; o padrão é escuro.
  - Dentro do menu, o botão de lua/sol do menu avisa a tela (postMessage).
  - Aberta sozinha ("Testar como usuário"), a tela ganha o próprio botão no canto
    superior direito.
  Uso: incluir no <head>. Telas com fundo animado chamam SekkeTema.onChange(fn).
*/
(() => {
  const KEY = "sekke-tema";
  const salvo = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  let tema = new URLSearchParams(location.search).get("tema") || salvo() || "dark";
  const root = document.documentElement;
  root.dataset.tema = tema;

  // Modo Light do Figma (Sekke · Tema) aplicado às variáveis das telas
  const css = document.createElement("style");
  css.textContent = `
html[data-tema="light"] {
  --canvas: #faf9fb; --elevado: #faf9fb; --desabilitado: #e6e4e7;
  --border-sutil: #e6e4e7; --border-padrao: #84828e;
  --acao: #583073; --acao-hover: #6b3a8f;
  --texto-primario: #211f26; --texto-secundario: #3f384d; --texto-placeholder: #76717a;
  --texto-desabilitado: #a5a1aa; --texto-erro: #b92934; --lilac: #6c5680;
  color-scheme: light;
}
html[data-tema="light"] main.card { border: 1px solid #e6e4e7; box-shadow: 0 1px 2px rgba(13,13,13,.04), 0 8px 24px rgba(13,13,13,.04); }
html[data-tema="light"] .submit:not(:disabled), html[data-tema="light"] .btn { color: #faf9fb; }
html[data-tema="light"] .ico-lock { color: #84828e; }
html[data-tema="light"] .input:focus-within .ico-lock { color: #6c5680; }
html[data-tema="light"] .field-error, html[data-tema="light"] .otp-error { color: #b92934; }
html[data-tema="light"] .field.has-error .input, html[data-tema="light"] .field.has-error .input:focus-within { border-color: #dd4249; }
html[data-tema="light"] .otp.invalid .otp-box { border-color: #dd4249; background: #fff9f8; color: #b92934; }
html[data-tema="light"] .sent-ico { color: #6c5680; }
html[data-tema="light"] .forca[data-nivel="1"] { --forca: #dd4249; }
html[data-tema="light"] .forca[data-nivel="2"] { --forca: #c78a00; }
html[data-tema="light"] .forca[data-nivel="3"] { --forca: #8a9a00; }
html[data-tema="light"] .forca[data-nivel="4"] { --forca: #008a55; }
html[data-tema="light"] .flow-voltar { background: rgba(18,17,19,.06); color: #3f384d; }
html[data-tema="light"] .flow-voltar:hover { background: rgba(18,17,19,.1); color: #211f26; }
.tema-btn {
  position: fixed; top: 24px; right: 24px; z-index: 60; width: 36px; height: 36px; border-radius: 10px; border: 0; cursor: pointer;
  display: grid; place-items: center; background: rgba(255,255,255,.06); color: #a5a1aa; transition: background .2s, color .2s;
}
.tema-btn:hover { background: rgba(255,255,255,.1); color: #faf9fb; }
.tema-btn:focus-visible { outline: 2px solid #be93e4; outline-offset: 2px; }
html[data-tema="light"] .tema-btn { background: rgba(18,17,19,.06); color: #3f384d; }
html[data-tema="light"] .tema-btn:hover { background: rgba(18,17,19,.1); color: #211f26; }
html[data-tema="light"] .tema-btn:focus-visible { outline-color: #6c5680; }`;
  document.head.appendChild(css);

  // logo: versão clara da marca no modo claro
  const LOGO_CLARO = {
    "sekke-brand-mark-reverse.svg": "assets/login/sekke-brand-mark-color.svg",
    "sekke-wordmark-reverse.svg": "assets/login/sekke-wordmark-black.svg",
  };
  function trocarLogos() {
    document.querySelectorAll("img").forEach((img) => {
      const orig = img.dataset.srcEscuro || img.getAttribute("src") || "";
      const nome = orig.split("/").pop();
      if (!LOGO_CLARO[nome]) return;
      img.dataset.srcEscuro = orig;
      img.src = tema === "light" ? LOGO_CLARO[nome] : orig;
    });
  }

  const LUA = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13.5 9.6A5.6 5.6 0 0 1 6.4 2.5a5.6 5.6 0 1 0 7.1 7.1Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  const SOL = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="3" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.5v1.3M8 13.2v1.3M1.5 8h1.3M13.2 8h1.3M3.4 3.4l.9.9M11.7 11.7l.9.9M3.4 12.6l.9-.9M11.7 4.3l.9-.9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  let btn = null;
  function atualizarBotao() {
    if (!btn) return;
    btn.innerHTML = tema === "light" ? SOL : LUA; // escuro: lua · claro: sol
    btn.setAttribute("aria-label", tema === "light" ? "Mudar para o modo escuro" : "Mudar para o modo claro");
  }

  const ouvintes = [];
  function aplicar(t) {
    if (t !== "light" && t !== "dark") return;
    const mudou = t !== tema;
    tema = t; root.dataset.tema = t;
    try { localStorage.setItem(KEY, t); } catch (e) {}
    trocarLogos(); atualizarBotao();
    if (mudou) ouvintes.forEach((fn) => fn(t));
  }
  window.SekkeTema = {
    get: () => tema,
    set: aplicar,
    toggle: () => aplicar(tema === "light" ? "dark" : "light"),
    onChange: (fn) => ouvintes.push(fn),
  };

  // o menu avisa a tela quando o tema muda
  window.addEventListener("message", (e) => { if (e.data && e.data.sekkeTheme) aplicar(e.data.sekkeTheme); });

  function iniciar() {
    trocarLogos();
    if (window.parent === window) { // tela sozinha: botão próprio
      btn = document.createElement("button");
      btn.type = "button"; btn.className = "tema-btn";
      btn.addEventListener("click", () => window.SekkeTema.toggle());
      document.body.appendChild(btn);
      atualizarBotao();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();

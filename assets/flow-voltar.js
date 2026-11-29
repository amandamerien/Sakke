/*
  Botão "Voltar" das telas de fluxo quando abertas em "Testar como usuário".
  Fica no canto superior esquerdo e leva de volta ao fluxo no menu.
  Uso: incluir este arquivo no head com data-flow="login" (id do fluxo no menu).
  Dentro do menu (iframe) não aparece.
*/
(() => {
  if (window.parent !== window) return;
  const flow = document.currentScript && document.currentScript.dataset.flow;
  const a = document.createElement("a");
  a.href = "menu-efeitos.html" + (flow ? "#" + flow : "");
  a.className = "flow-voltar";
  a.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>Voltar';
  const css = document.createElement("style");
  css.textContent =
    ".flow-voltar{position:fixed;top:24px;left:24px;z-index:60;display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px 0 10px;" +
    "border-radius:10px;background:rgba(255,255,255,.06);color:#a5a1aa;font:500 14px/1 'PP Neue Montreal',Geist,ui-sans-serif,system-ui,sans-serif;" +
    "text-decoration:none;transition:background .2s,color .2s}" +
    ".flow-voltar:hover{background:rgba(255,255,255,.1);color:#faf9fb}" +
    ".flow-voltar:focus-visible{outline:2px solid #be93e4;outline-offset:2px}";
  document.head.appendChild(css);
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(a));
  if (document.body) document.body.appendChild(a);
})();

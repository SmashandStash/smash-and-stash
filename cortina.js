/* Cortina entre as páginas do site: fecha ao clicar num link interno e abre na página seguinte.
   Também dá a saída suave das janelas (dialog). Quem pede menos movimento no aparelho não vê nada disso. */
(() => {
  const raiz = document.documentElement, calmo = matchMedia("(prefers-reduced-motion:reduce)").matches, CHAVE = "ss-cortina";
  const pega = () => { try { const v = sessionStorage.getItem(CHAVE); sessionStorage.removeItem(CHAVE); return v && Date.now() - v < 15000; } catch (e) { return false; } };
  const base = new URL("./", document.currentScript.src).href;
  let pano = null;
  const cria = classe => { if (pano) pano.remove(); pano = document.createElement("div"); pano.className = "cortina " + classe; pano.setAttribute("aria-hidden", "true"); pano.innerHTML = '<i></i><img src="' + base + 'logo.webp" alt="" width="1000" height="505">'; raiz.append(pano); return pano; };
  const tira = () => { if (pano) { pano.remove(); pano = null; } };
  if (pega() && !calmo) { // chegou por um link do próprio site: começa coberto e abre
    cria("fechada");
    let abriu = false; const abre = () => { if (abriu) return; abriu = true; const p = pano; requestAnimationFrame(() => requestAnimationFrame(() => { if (!p) return; p.className = "cortina abre"; setTimeout(() => { if (pano === p) tira(); }, 700); })); };
    document.addEventListener("DOMContentLoaded", () => setTimeout(abre, 140)); setTimeout(abre, 2500);
  }
  if (calmo) return;
  const fecha = HTMLDialogElement.prototype.close;
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
    const u = new URL(a.href, location.href);
    if (!u.href.startsWith(base) || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault(); if (pano && pano.classList.contains("fecha")) return;
    try { sessionStorage.setItem(CHAVE, Date.now()); } catch (x) {}
    const p = cria("fecha"), j = document.querySelector("dialog[open]");
    if (j) { if (p.showPopover) { p.popover = "manual"; p.showPopover(); } else fecha.call(j); } // a janela aberta fica por cima de tudo: a cortina precisa subir também
    setTimeout(() => { location.href = u.href; }, 430); setTimeout(tira, 9000);
  });
  addEventListener("pageshow", e => { if (e.persisted) { pega(); tira(); } }); // voltou pelo botão voltar
  // janelas: anima a saída antes de fechar
  HTMLDialogElement.prototype.close = function (v) {
    if (!this.open || this.classList.contains("saindo")) return;
    this.classList.add("saindo"); setTimeout(() => { this.classList.remove("saindo"); fecha.call(this, v); }, 190);
  };
  addEventListener("cancel", e => { if (e.target instanceof HTMLDialogElement && !e.defaultPrevented) { e.preventDefault(); e.target.close(); } }, true);
})();

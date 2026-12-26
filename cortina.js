/* Cortina entre as páginas do site: fecha ao clicar num link interno e abre na página seguinte.
   Também dá a saída suave das janelas (dialog). Quem pede menos movimento no aparelho vê a mesma cortina só aparecendo e sumindo, sem nada correndo pela tela. */
(() => {
  const raiz = document.documentElement, calmo = matchMedia("(prefers-reduced-motion:reduce)").matches, CHAVE = "ss-cortina";
  const pega = () => { try { const v = sessionStorage.getItem(CHAVE); sessionStorage.removeItem(CHAVE); return v && Date.now() - v < 15000; } catch (e) { return false; } };
  const base = new URL("./", document.currentScript.src).href;
  let pano = null;
  const cria = classe => { if (pano) pano.remove(); pano = document.createElement("div"); pano.className = "cortina " + classe + (calmo ? " suave" : ""); pano.setAttribute("aria-hidden", "true"); pano.innerHTML = '<i></i><img src="' + base + 'logo-completo.webp" alt="" width="1000" height="762">'; raiz.append(pano); return pano; };
  const tira = () => { if (pano) { pano.remove(); pano = null; } };
  const recarregou = (performance.getEntriesByType("navigation")[0] || {}).type === "reload";
  if (pega() || recarregou) { // chegou por um link do próprio site, ou recarregou: começa coberto e abre
    cria("fechada");
    let abriu = false; const abre = () => { if (abriu) return; abriu = true; const p = pano; requestAnimationFrame(() => requestAnimationFrame(() => { if (!p) return; p.className = "cortina abre" + (calmo ? " suave" : ""); setTimeout(() => { if (pano === p) tira(); }, 700); })); };
    // ao recarregar, espera a primeira imagem ficar pronta para a cortina abrir com tudo no lugar
    document.addEventListener("DOMContentLoaded", () => { const i = recarregou && document.querySelector("#palco img"); (i ? Promise.all([i.decode().catch(() => {}), new Promise(r => setTimeout(r, 380))]) : new Promise(r => setTimeout(r, 140))).then(abre); });
    setTimeout(abre, 2500);
  }
  const fecha = HTMLDialogElement.prototype.close;
  // com a cortina fechada, a rolagem não mexe na página escondida (senão ela abria já nos heróis)
  for (const ev of ["wheel", "touchmove"]) addEventListener(ev, e => { if (pano && !pano.classList.contains("abre")) { e.preventDefault(); e.stopImmediatePropagation(); } }, { passive: false, capture: true });
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
    const u = new URL(a.href, location.href);
    // menu da própria página: cobre, pula para a parte certa e abre (se já está pertinho, só rola)
    if (u.pathname === location.pathname && u.search === location.search && u.hash.length > 1) {
      const alvo = document.getElementById(decodeURIComponent(u.hash.slice(1)));
      const topo = alvo && alvo.id === "topo", falta = topo ? scrollY : alvo ? Math.abs(alvo.getBoundingClientRect().top) : 0;
      if (!alvo || document.querySelector("dialog[open]")) return;
      if (falta < innerHeight * .9) { if (topo) { e.preventDefault(); scrollTo({ top: 0, behavior: calmo ? "instant" : "smooth" }); } return; }
      e.preventDefault(); if (pano) return;
      const p = cria("fecha rapida");
      setTimeout(() => {
        if (topo) scrollTo({ top: 0, behavior: "instant" }); else alvo.scrollIntoView({ behavior: "instant", block: "start" }); if (location.hash !== u.hash) history.pushState(null, "", u.hash);
        setTimeout(() => { p.className = "cortina abre rapida" + (calmo ? " suave" : ""); setTimeout(() => { if (pano === p) tira(); }, 520); }, 130);
      }, 370);
      return;
    }
    if (!u.href.startsWith(base) || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault(); if (pano && pano.classList.contains("fecha")) return;
    try { sessionStorage.setItem(CHAVE, Date.now()); } catch (x) {}
    const p = cria("fecha"), j = document.querySelector("dialog[open]");
    if (j) { if (p.showPopover) { p.popover = "manual"; p.showPopover(); } else fecha.call(j); } // a janela aberta fica por cima de tudo: a cortina precisa subir também
    setTimeout(() => { location.href = u.href; }, 430); setTimeout(tira, 9000);
  });
  // apertou recarregar: a cortina já vai fechando enquanto o navegador busca a página (clique em link de e-mail ou de fora não conta)
  let clique = -9e9; addEventListener("click", () => { clique = performance.now(); }, true);
  addEventListener("beforeunload", () => { if (pano || performance.now() - clique < 1500) return; const p = cria("fecha"); if (document.querySelector("dialog[open]") && p.showPopover) { p.popover = "manual"; p.showPopover(); } setTimeout(tira, 4000); });
  addEventListener("pageshow", e => { if (e.persisted) { pega(); tira(); } }); // voltou pelo botão voltar
  // janelas: anima a saída antes de fechar
  HTMLDialogElement.prototype.close = function (v) {
    if (!this.open || this.classList.contains("saindo")) return;
    this.classList.add("saindo"); setTimeout(() => { this.classList.remove("saindo"); fecha.call(this, v); }, 190);
  };
  addEventListener("cancel", e => { if (e.target instanceof HTMLDialogElement && !e.defaultPrevented) { e.preventDefault(); e.target.close(); } }, true);
})();

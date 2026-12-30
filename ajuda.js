/* Ajuda do Chip: conversa com a IA do servidor (rota "ajuda").
   Quem decide se a conta é a do ADM é o SERVIDOR, a cada pergunta. O texto sobre o painel não está neste arquivo nem no site.
   A resposta entra sempre como texto puro. A conversa fica só na memória desta página: fechou, sumiu. */
const NO_PAINEL = !!document.getElementById('painel'), CASA = document.getElementById('palco') ? '' : 'index.html';
const IR = { video: ['Ver o vídeo', '#video'], 'como-jogar': ['Como se joga', '#como-jogar'], herois: ['Ver heróis', '#herois'], construcoes: ['Ver construções', '#construcoes'], imagens: ['Ver imagens', '#imagens'], ranking: ['Ver ranking', '#ranking'], jogadores: ['Buscar jogador', 'jogador.html'], novidades: ['Ver novidades', '#novidades'], duvidas: ['Ver dúvidas', '#duvidas'], beta: ['Entrar no beta', '#beta'], palavra: ['Palavra do dia', '#palavra'],
  'fale-conosco': ['Fale conosco', 'sac.html'], denunciar: ['Denunciar jogador', 'denuncia.html'], privacidade: ['Política de Privacidade', 'privacidade.html'], termos: ['Termos de Uso', 'termos.html'], 'excluir-conta': ['Como excluir a conta', 'privacidade.html#excluir-conta'] };
const ERRO = { limite: 'Você já fez bastante pergunta por hoje. Volte amanhã ou use o Fale conosco.', espera: 'Calma, uma de cada vez! Espere alguns segundos e pergunte de novo.', cota: 'Já respondi muita gente hoje e preciso descansar. Volto amanhã. Se for urgente, use o Fale conosco.', grande: 'A pergunta ficou grande demais. Tente resumir.', proibido: 'Não consigo ajudar com isso. Se precisar, use o Fale conosco.' };
const SUGERE = NO_PAINEL ? ['Os e-mails que colei ficam salvos?', 'Como mando um presente?', 'Qual a diferença entre silenciar e banir?'] : ['Como entro no beta?', 'Quanto custa o Quartel?', 'Como troco de herói?'];

const st = document.createElement('style'); st.textContent = `
.ajuda-abre{position:fixed;right:14px;bottom:22px;z-index:51;display:grid;justify-items:center;width:72px;padding:0;border:0;background:none;color:#fff;font:800 14px/1 Nunito,sans-serif;cursor:pointer;opacity:var(--oa,1);transition:opacity .15s linear,visibility .25s}
.ajuda-abre i{display:block;width:64px;height:64px;border:4px solid var(--tinta);border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 30%,#aee1ff,#3f8cf0);box-shadow:0 0 0 3px #fff,0 5px 14px #0d1b4599}
.ajuda-abre img,.ajuda-topo img{width:100%;height:100%;object-fit:cover;display:block}
.ajuda-abre span{margin-top:-9px;padding:5px 11px 6px;border:3px solid var(--tinta);border-radius:99px;background:var(--ouro);color:var(--tinta);position:relative}
.ajuda-abre:focus-visible{outline:4px solid #fff;outline-offset:3px;border-radius:20px}
.ajuda-abre.longe,.na-palavra .ajuda-abre,.ajuda-aberta .ajuda-abre{opacity:0;visibility:hidden}
.tem-ajuda .bolha{bottom:122px}.ajuda-aberta .bolha{visibility:hidden;opacity:0}
.ajuda{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;flex-direction:column;width:min(400px,100vw - 20px);height:min(620px,100dvh - 32px);border:4px solid var(--tinta);border-radius:24px;overflow:hidden;background:#f4faff;box-shadow:0 10px 34px #0d1b4580;font:600 17px/1.45 Nunito,sans-serif;color:var(--tinta);animation:ajuda-entra .22s cubic-bezier(.3,1.3,.5,1)}
.ajuda[hidden]{display:none}@keyframes ajuda-entra{from{opacity:0;transform:translateY(24px) scale(.96)}}
.ajuda-topo{display:flex;align-items:center;gap:12px;padding:10px 12px 11px;color:#fff;background:linear-gradient(#2b69ee,#163a9f);border-bottom:4px solid var(--tinta)}
.ajuda-topo i{flex:none;width:50px;height:50px;border:3px solid var(--tinta);border-radius:15px;overflow:hidden;background:radial-gradient(circle at 50% 30%,#aee1ff,#3f8cf0)}
.ajuda-topo b{display:block;font:400 23px/1.1 Lilita,"Arial Black",sans-serif;text-shadow:0 2px 0 var(--tinta)}.ajuda-topo span{font-size:14px;line-height:1.25;display:block}
.ajuda-topo button{margin-left:auto;flex:none;width:44px;height:44px;border:0;border-radius:12px;background:none;color:#fff;font-size:30px;line-height:1;cursor:pointer}.ajuda-topo button:hover{background:#ffffff26}
.ajuda-papo{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:10px;padding:14px}
.ajuda-papo>div{max-width:88%;padding:9px 14px 10px;border:2px solid var(--tinta);border-radius:18px;white-space:pre-wrap;overflow-wrap:anywhere}
.ajuda-papo .dele{align-self:flex-start;background:#fff;border-bottom-left-radius:5px}.ajuda-papo .meu{align-self:flex-end;background:#1d56d8;color:#fff;border-bottom-right-radius:5px}.ajuda-papo .ruim{background:#fff3cd}
.ajuda-papo a{display:table;margin-top:9px;padding:9px 15px 10px;border:2px solid var(--tinta);border-radius:12px;background:var(--ouro);color:var(--tinta);font-weight:800;text-decoration:none}
.ajuda-papo .pensa::after{content:"";display:inline-block;width:2.2em;height:.5em;background:radial-gradient(circle,var(--tinta) 38%,#0000 42%) 0/.73em 100%;animation:ajuda-pensa 1s steps(4) infinite}@keyframes ajuda-pensa{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 -34% 0 0)}}
.ajuda-ideias{display:flex;flex-wrap:wrap;gap:8px;padding:0 14px 12px}.ajuda-ideias:empty{display:none}
.ajuda-ideias button{min-height:44px;padding:8px 14px;border:2px solid #1d56d8;border-radius:14px;background:#fff;color:#1848c4;font:800 15px/1.25 Nunito,sans-serif;text-align:left;cursor:pointer}.ajuda-ideias button:hover{background:#eaf2ff}
.ajuda form{display:flex;gap:8px;padding:10px 12px;border-top:3px solid var(--tinta);background:#fff}
.ajuda textarea{flex:1;min-width:0;height:48px;max-height:120px;padding:10px 12px;border:2px solid var(--tinta);border-radius:14px;resize:none;background:#fff;color:var(--tinta);font:600 17px/1.4 Nunito,sans-serif}
.ajuda form button{flex:none;width:52px;height:48px;border:3px solid var(--tinta);border-radius:14px;background:var(--ouro);color:var(--tinta);cursor:pointer;display:grid;place-items:center}.ajuda form button:disabled{opacity:.5;cursor:default}
.ajuda-nota{margin:0;padding:0 14px 10px;background:#fff;color:#46558a;font-size:13.5px;line-height:1.35}.ajuda-ts{height:0;overflow:hidden;background:#fff}.ajuda-ts.mostra-robo{height:auto;flex:none;padding:0 12px 8px}.ajuda-ts.mostra-robo::before{content:"Confirme que você não é um robô:";display:block;padding-bottom:6px;font-size:15px;font-weight:800}
.ajuda-papo .denovo{display:table;margin-top:9px;min-height:44px;padding:9px 15px 10px;border:2px solid var(--tinta);border-radius:12px;background:#1d56d8;color:#fff;font:800 16px/1.3 Nunito,sans-serif;cursor:pointer}
.ajuda :is(button,textarea,a):focus-visible{outline:3px solid #ff8a00;outline-offset:2px}
@media(max-width:560px){.ajuda-abre{right:8px;bottom:14px;width:62px;font-size:13px}.ajuda-abre i{width:52px;height:52px;border-width:3px}.tem-ajuda .bolha{bottom:100px}.ajuda{right:10px;bottom:10px;height:min(620px,100dvh - 76px)}}
@media(prefers-reduced-motion:reduce){.ajuda{animation:none}.ajuda-papo .pensa::after{animation:none}}`;
document.head.append(st);
const faz = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const rosto = () => { const i = faz('i'), g = faz('img'); g.src = 'r-aldeao.webp'; g.alt = ''; i.append(g); return i; };

const abre = faz('button', 'ajuda-abre'); abre.type = 'button'; abre.setAttribute('aria-label', 'Abrir a ajuda do Chip'); abre.append(rosto(), faz('span', '', 'Ajuda'));
const cx = faz('section', 'ajuda'); cx.hidden = true; cx.setAttribute('role', 'dialog'); cx.setAttribute('aria-label', 'Ajuda do Chip');
const topo = faz('div', 'ajuda-topo'), nome = faz('div'), sub = faz('span', '', NO_PAINEL ? 'Dúvidas sobre o painel, o jogo e o site' : 'Dúvidas sobre o jogo e o site'), fecha = faz('button', '', '×'); fecha.type = 'button'; fecha.setAttribute('aria-label', 'Fechar a ajuda'); nome.append(faz('b', '', 'Pergunte ao Chip'), sub); topo.append(rosto(), nome, fecha);
const papo = faz('div', 'ajuda-papo'); papo.setAttribute('aria-live', 'polite'); const ideias = faz('div', 'ajuda-ideias');
const f = faz('form'), tx = faz('textarea'), vai = faz('button'); tx.id = 'ajuda-texto'; tx.maxLength = 300; tx.placeholder = 'Escreva sua dúvida'; tx.setAttribute('aria-label', 'Sua dúvida'); vai.type = 'submit'; vai.setAttribute('aria-label', 'Enviar'); vai.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M3 20.500 21.500 12 3 3.500l2.600 6.900L14 12l-8.400 1.600z"/></svg>'; f.append(tx, vai);
const ts = faz('div', 'ajuda-ts'); cx.append(topo, papo, ideias, f, ts, faz('p', 'ajuda-nota', 'Resposta feita por IA, pode errar. Não escreva dados pessoais.'));
document.body.append(abre, cx); document.documentElement.classList.add('tem-ajuda');

let c = null, conta = null, hist = [], ocupado = false, token = '', wid = null, codigo = '', olha = 0;
const desce = () => { papo.scrollTop = papo.scrollHeight; };
function fala(quem, texto, ruim) {
  const d = faz('div', quem + (ruim ? ' ruim' : '')); let ir = null;
  if (quem === 'dele') texto = texto.replace(/\s*\[ir:([a-z-]+)\]/g, (_, k) => { if (!ir && IR[k]) ir = IR[k]; return ''; }).replace(/\*\*/g, '').trim();
  d.textContent = texto; if (ir) { const a = faz('a', '', ir[0]); a.href = ir[1][0] === '#' ? CASA + ir[1] : ir[1]; a.onclick = () => { if (innerWidth < 900) some(false); }; d.append(a); }
  papo.append(d); desce(); return d;
}
function comeca() {
  hist = []; papo.replaceChildren(); fala('dele', NO_PAINEL ? 'Oi, Lucas! Pode perguntar sobre o painel, o jogo ou o site.' : 'Oi, eu sou o Chip! Pergunte sobre o jogo ou onde fica cada coisa no site.');
  ideias.replaceChildren(...SUGERE.map(t => { const b = faz('button', '', t); b.type = 'button'; b.onclick = () => manda(t); return b; }));
}
/* o login e o anti-robô só carregam quando a pessoa abre a ajuda */
async function prepara() {
  if (c) return true;
  try {
    const m = await import('./conta.js?v=19'); await Promise.race([m.auth.authStateReady(), new Promise(r => setTimeout(r, 4000))]); c = m;
    m.quandoMudarLogin(u => { const id = u ? u.uid : ''; if (conta !== null && conta !== id && !ocupado) comeca(); conta = id; });
    if (!window.turnstile && !document.getElementById('ts-api')) { const s = faz('script'); s.id = 'ts-api'; s.async = true; s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; document.head.append(s); }
    const monta = n => { if (wid !== null) return; if (!window.turnstile) { if (n < 40) setTimeout(monta, 300, n + 1); else codigo = 'não carregou'; return; }
      wid = window.turnstile.render(ts, { sitekey: m.SITE_KEY, size: cx.clientWidth < 340 ? 'compact' : 'flexible', language: 'pt-br', theme: 'light',
        callback: t => { token = t; codigo = ''; clearTimeout(olha); ts.classList.remove('mostra-robo'); }, 'expired-callback': () => { token = ''; }, 'before-interactive-callback': () => ts.classList.add('mostra-robo'), 'error-callback': e => { token = ''; codigo = String(e || 'sem código'); ts.classList.add('mostra-robo'); } }); vigia(); }; monta(0);
    return true;
  } catch (e) { return false; }
}
/* se a verificação não passar sozinha em 3 segundos, a caixinha aparece para a pessoa marcar */
function vigia() { clearTimeout(olha); olha = setTimeout(() => { if (!token) ts.classList.add('mostra-robo'); }, 3000); }
async function pegaToken() { for (let i = 0; i < 300 && !token; i++) { if (codigo && i > 60) break; if (wid === null && i > 75) break; await new Promise(r => setTimeout(r, 200)); } const t = token; token = ''; return t; }
function outroToken() { token = ''; codigo = ''; try { window.turnstile.reset(wid); vigia(); } catch (e) {} }
/* depois da primeira verificação, o servidor dá um passe de 30 minutos e a caixinha não volta a cada pergunta */
let passe = '';
async function pergunta(q) {
  for (let v = 0; v < 3; v++) {
    if (passe) {
      const r = await c.pedir('ajuda', { passe, msg: q, hist: hist.slice(-3) }, !!c.auth.currentUser);
      if (r.ok || r.erro !== 'robo') return r;
      passe = ''; if (!token) outroToken(); continue;
    }
    const t = await pegaToken(); if (!t) return { ok: false, erro: 'robo', det: 'Este aparelho não passou na verificação de robô (código ' + (codigo || 'tempo') + '). Marque a caixinha abaixo, se ela aparecer, e tente de novo.' };
    const r = await c.pedir('ajuda', { ts: t, msg: q, hist: hist.slice(-3) }, !!c.auth.currentUser);
    if (r.passe) { passe = r.passe; ts.classList.remove('mostra-robo'); clearTimeout(olha); } else outroToken();
    if (r.ok || r.erro !== 'robo') return r;
  }
  return { ok: false, erro: 'robo', det: 'O servidor não aceitou a verificação de robô (código S1). Tente de novo daqui a pouco.' };
}
async function manda(q) {
  q = q.trim(); if (!q || ocupado) return; ocupado = true; vai.disabled = true; ideias.replaceChildren(); tx.value = ''; tx.style.height = '';
  fala('meu', q); const p = faz('div', 'dele pensa'); p.setAttribute('aria-label', 'O Chip está pensando'); papo.append(p); desce();
  let r = { ok: false, erro: 'rede' };
  if (await prepara()) r = await pergunta(q);
  p.remove(); ocupado = false; vai.disabled = false;
  if (r.ok && r.r) { fala('dele', String(r.r)); hist.push({ p: q, r: String(r.r).slice(0, 600) }); }
  else {
    const d = fala('dele', (r.det || ERRO[r.erro] || 'Não consegui responder agora (código ' + (r.erro || 'rede') + (r.status ? ' ' + r.status : '') + (r.cod ? ' ' + r.cod : '') + '). Tente de novo daqui a pouco ou use o Fale conosco.') + (r.erro === 'espera' || r.erro === 'grande' || r.erro === 'robo' ? '' : ' [ir:fale-conosco]'), true);
    if (!['limite', 'cota', 'grande', 'proibido'].includes(r.erro)) { const b = faz('button', 'denovo', 'Tentar de novo'); b.type = 'button'; b.onclick = () => { b.remove(); manda(q); }; d.append(b); desce(); }
  }
  if (matchMedia('(hover:hover)').matches) tx.focus();
}
function some(on) { cx.hidden = !on; document.documentElement.classList.toggle('ajuda-aberta', on); if (on) { if (!papo.childElementCount) comeca(); prepara(); if (matchMedia('(hover:hover)').matches) tx.focus(); else fecha.focus(); } else abre.focus({ preventScroll: true }); }
abre.onclick = () => some(true); fecha.onclick = () => some(false);
cx.addEventListener('keydown', e => { if (e.key === 'Escape') some(false); }); cx.addEventListener('wheel', e => e.stopPropagation(), { passive: true });
f.onsubmit = e => { e.preventDefault(); manda(tx.value); };
tx.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); manda(tx.value); } };
tx.oninput = () => { tx.style.height = 'auto'; tx.style.height = Math.min(120, tx.scrollHeight + 4) + 'px'; };
/* na abertura o botão some, para não tampar os heróis */
const palco = document.getElementById('palco');
if (palco) { const v = () => { const o = Math.min(1, Math.max(0, 1.4 - palco.getBoundingClientRect().bottom / innerHeight * 2)); abre.style.setProperty('--oa', o.toFixed(2)); abre.classList.toggle('longe', o < .05); }; addEventListener('scroll', v, { passive: true }); addEventListener('resize', v); v(); }
/* no painel, só aparece depois do login */
if (NO_PAINEL) { const p = document.getElementById('painel'), v = () => { abre.hidden = p.hidden; if (p.hidden && !cx.hidden) some(false); }; abre.style.display = ''; new MutationObserver(v).observe(p, { attributes: true, attributeFilter: ['hidden'] }); v(); st.append('.ajuda-abre[hidden]{display:none}#lista{padding-bottom:110px}'); }

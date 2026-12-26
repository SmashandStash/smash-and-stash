/* Pedido de vaga no beta: vai para o painel pelo mesmo caminho do Fale conosco (aba "Vagas do beta").
   O servidor e o anti-robô só são carregados quando a pessoa abre a janela. O botão de e-mail só aparece se o envio falhar. */
const V = k => document.getElementById('vaga-' + k), janela = document.getElementById('vaga');
let c = null, robo = null, enviando = false, extra = '', semTs = 0;
const diz = (tipo, t) => { const a = V('aviso'); a.hidden = !t; a.className = 'aviso ' + tipo; a.textContent = t || ''; };
/* tira o separador para ninguém bagunçar a lista do painel */
const limpa = s => String(s || '').replace(/[|\s]+/g, ' ').trim().slice(0, 60);

async function aparelho() {
  try {
    const u = navigator.userAgentData;
    if (u && u.platform === 'Android') { const d = await u.getHighEntropyValues(['model', 'platformVersion']); extra = ' | Código: ' + (limpa(d.model) || '-') + ' | Android: ' + (limpa(d.platformVersion).split('.')[0] || '-'); }
    else { const m = navigator.userAgent.match(/Android (\d+)/); if (m) extra = ' | Android: ' + m[1]; }
  } catch (e) {}
}
async function prepara() {
  if (c) return;
  try {
    c = await import('./conta.js?v=19');
    if (!document.getElementById('ts-api')) { const s = document.createElement('script'); s.id = 'ts-api'; s.async = true; s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; document.head.append(s); }
    robo = c.antiRobo(V('ts')); aparelho();
  } catch (e) { c = null; V('mail').hidden = false; diz('erro', 'Não foi possível carregar o envio. Confira sua internet ou mande por e-mail.'); }
}
document.querySelectorAll('[data-vaga]').forEach(a => a.addEventListener('click', () => { V('ok').hidden = true; diz('', ''); prepara(); }));

V('f').addEventListener('submit', async e => {
  e.preventDefault(); if (enviando) return;
  const email = V('e').value.trim(), cel = limpa(V('c').value), b = V('envia');
  if (cel.length < 3) { diz('erro', 'Escreva a marca e o modelo do celular.'); V('c').focus(); return; }
  if (!c || !robo) { V('mail').hidden = false; diz('erro', 'Ainda carregando. Tente de novo em alguns segundos ou mande por e-mail.'); prepara(); return; }
  const ts = robo.token(); if (!ts) { V('mail').hidden = ++semTs < 2; diz('erro', 'Espere a verificação ficar verde e toque em enviar de novo.'); return; }
  enviando = true; b.disabled = true; b.textContent = 'Enviando...'; diz('', '');
  const r = await c.pedir('sac', { ts, email, id: '', assunto: 'outro', msg: 'PEDIDO DE VAGA NO BETA | Celular: ' + cel + extra }, false);
  enviando = false; b.disabled = false; b.textContent = 'Enviar pedido'; robo.reiniciar();
  if (!r.ok) { V('mail').hidden = false; diz('erro', c.textoErro(r.erro) + ' Se preferir, mande por e-mail.'); return; }
  V('f').hidden = true; V('ok').hidden = false; V('ok-e').textContent = email;
});

/* Fale conosco: funciona sem login (chega como "não verificado").
   Com login do Google, ou aberto pelo jogo (link com código), chega como verificado. */
import { entrar, sair, quandoMudarLogin, pedir, textoErro, lerCodigo, antiRobo, aviso, auth } from './conta.js?v=19';

const $ = id => document.getElementById(id);
const ficha = $('ficha'), btn = $('enviar'), av = $('aviso');
const robo = antiRobo($('ts'));
let codigo = lerCodigo(), doJogo = false, enviando = false;

function selo() {
  const u = auth.currentUser, tx = $('seloTx'), b = $('entrar'), s = $('sair');
  s.hidden = doJogo || !u; b.hidden = doJogo || !!u;
  if (doJogo) { tx.textContent = '✅ Aberto pelo jogo: sua mensagem chega como verificada.'; return; }
  if (u) { tx.textContent = '✅ Conectado com o Google: sua mensagem chega como verificada.'; }
  else { tx.textContent = 'Sem login: sua mensagem chega como não verificada.'; }
}
$('entrar').onclick = async () => {
  try { await entrar(); } catch (e) { if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') aviso(av, 'erro', 'Não foi possível entrar com o Google agora. Você pode enviar sem login.'); }
};
$('sair').onclick = () => sair();
quandoMudarLogin(async u => {
  selo();
  if (u && !doJogo && !$('id').value) { const r = await pedir('eu', {}, true); if (r.ok && r.id) $('id').value = r.id; }
  if (u && u.email && !$('email').value) $('email').value = u.email;
});
document.querySelectorAll('input[name=assunto]').forEach(r => r.onchange = () => { $('ajudaDen').hidden = r.value !== 'denuncia' || !r.checked; });

/* veio do jogo: o código traz o ID do jogador */
if (codigo) pedir('cod/ve', { c: codigo }).then(r => {
  if (r.ok && r.p === 'sac') { doJogo = true; $('id').value = r.id; $('id').readOnly = true; selo(); }
  else { codigo = ''; aviso(av, 'info', textoErro('codigo')); }
});

ficha.addEventListener('submit', async ev => {
  ev.preventDefault(); if (enviando) return;
  const email = $('email').value.trim(), msg = $('msg').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { aviso(av, 'erro', textoErro('email')); $('email').focus(); return; }
  if (msg.length < 5) { aviso(av, 'erro', textoErro('curto')); $('msg').focus(); return; }
  const ts = robo.token(); if (!ts) { aviso(av, 'erro', 'Espere a verificação anti-robô ficar verde e toque em enviar de novo.'); return; }
  enviando = true; btn.disabled = true; btn.textContent = 'Enviando...'; aviso(av, 'enviando', 'Enviando sua mensagem...');
  const corpo = { ts, email, msg, id: $('id').value.trim(), assunto: (document.querySelector('input[name=assunto]:checked') || {}).value, c: codigo || undefined };
  const r = await pedir('sac', corpo, !!auth.currentUser);
  robo.reiniciar(); enviando = false; btn.disabled = false; btn.textContent = 'Enviar mensagem';
  if (r.ok) {
    codigo = '';
    aviso(av, 'ok', 'Mensagem enviada! A equipe responde pelo e-mail ' + email + '.');
    $('msg').value = '';
  } else {
    if (r.erro === 'codigo') { codigo = ''; doJogo = false; $('id').readOnly = false; selo(); aviso(av, 'erro', 'O link do jogo venceu. Sua mensagem continua aqui: espere a verificação e toque em enviar de novo.'); return; }
    aviso(av, 'erro', textoErro(r.erro)); } /* em erro, nada do que a pessoa escreveu é apagado */
});

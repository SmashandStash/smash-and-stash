/* Denunciar jogador: precisa do login do Google. Quem denuncia vem do login (o servidor pega do token),
   nunca do formulário. O servidor confere se o ID existe e mostra o nick atual. */
import { entrar, sair, quandoMudarLogin, pedir, textoErro, lerCodigo, antiRobo, aviso } from './conta.js?v=19';

const $ = id => document.getElementById(id);
const ficha = $('ficha'), btn = $('enviar'), av = $('aviso');
let robo = null, codigo = lerCodigo(), conferido = '', enviando = false;

$('entrar').onclick = async () => {
  try { await entrar(); } catch (e) { if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') aviso($('avisoPorta'), 'erro', 'Não foi possível entrar com o Google. Tente de novo.'); }
};
$('sair').onclick = () => sair();

quandoMudarLogin(async u => {
  $('porta').hidden = !!u; ficha.hidden = !u;
  if (!u) return;
  if (!robo) robo = antiRobo($('ts'));
  $('eu').textContent = '...';
  const r = await pedir('eu', {}, true);
  $('eu').textContent = r.ok ? (r.id ? r.nm + ' (' + r.id + ')' : (u.displayName || 'sua conta') + ' (sem perfil no jogo ainda)') : textoErro(r.erro);
  if (codigo) {
    const c = await pedir('cod/ve', { c: codigo });
    if (c.ok && c.p === 'den' && c.alvo) { $('alvo').value = c.alvo; await conferir(); }
    else if (!c.ok) { codigo = ''; aviso(av, 'info', textoErro('codigo')); }
  }
});

async function conferir() {
  const id = $('alvo').value.trim(); conferido = ''; $('alvoNm').value = ''; $('confNick').hidden = true;
  if (!/^L[a-z0-9]{6}$/i.test(id)) { aviso(av, 'erro', textoErro('id')); return false; }
  $('conferir').disabled = true; aviso(av, 'enviando', 'Conferindo o ID...');
  const r = await pedir('den/alvo', { id }, true);
  $('conferir').disabled = false;
  if (!r.ok) { aviso(av, 'erro', textoErro(r.erro)); return false; }
  conferido = r.id; $('alvoNm').value = r.nm;
  aviso(av, '', ''); const c = $('confNick'); c.hidden = false; c.textContent = 'Achamos: ' + r.nm + '. Confira se é esse mesmo antes de enviar.';
  return true;
}
$('conferir').onclick = conferir;
$('alvo').addEventListener('input', () => { if ($('alvo').value.trim() !== conferido) { conferido = ''; $('alvoNm').value = ''; $('confNick').hidden = true; } });

ficha.addEventListener('submit', async ev => {
  ev.preventDefault(); if (enviando) return;
  if (!conferido || conferido !== $('alvo').value.trim()) { if (!(await conferir())) return; }
  const motivos = [...document.querySelectorAll('input[name=motivo]:checked')].map(x => x.value), texto = $('texto').value.trim();
  if (!motivos.length) { aviso(av, 'erro', textoErro('motivo')); return; }
  if (texto.length < 5) { aviso(av, 'erro', textoErro('curto')); $('texto').focus(); return; }
  const ts = robo && robo.token(); if (!ts) { aviso(av, 'erro', 'Espere a verificação anti-robô ficar verde e toque em enviar de novo.'); return; }
  if (!confirm('Enviar a denúncia contra ' + $('alvoNm').value + ' (' + conferido + ')?')) return;
  enviando = true; btn.disabled = true; btn.textContent = 'Enviando...'; aviso(av, 'enviando', 'Enviando a denúncia...');
  const r = await pedir('den', { ts, alvo: conferido, motivos, texto, c: codigo || undefined }, true);
  robo.reiniciar(); enviando = false; btn.disabled = false; btn.textContent = 'Enviar denúncia';
  if (r.ok) {
    codigo = '';
    aviso(av, 'ok', 'Denúncia enviada. Obrigado por ajudar! A equipe vai analisar, e a pessoa não fica sabendo quem denunciou.');
    $('texto').value = ''; document.querySelectorAll('input[name=motivo]').forEach(x => x.checked = false);
  } else {
    if (r.erro === 'codigo') { codigo = ''; aviso(av, 'erro', 'O link do jogo venceu. Sua denúncia continua aqui: espere a verificação e toque em enviar de novo.'); return; }
    aviso(av, 'erro', textoErro(r.erro)); } /* em erro, nada do que a pessoa escreveu é apagado */
});

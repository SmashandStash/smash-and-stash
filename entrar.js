/* Botão "Entrar" da página inicial. O login do Google só é carregado quando a pessoa abre esta janela.
   O atalho do painel só aparece se o SERVIDOR confirmar que a conta é a do ADM. Esconder o botão não é a proteção:
   o painel e cada ação dele são conferidos de novo no servidor. */
const $ = id => document.getElementById(id);
const janela = $('conta'), abre = $('conta-abre');
let c = null, vez = 0;
const lembra = v => { try { v ? localStorage.setItem('ss-conta', '1') : localStorage.removeItem('ss-conta'); } catch (e) {} };
const rotulo = on => { abre.textContent = on ? 'Conta' : 'Entrar'; };
try { rotulo(localStorage.getItem('ss-conta') === '1'); } catch (e) {}

const mostra = q => ['espera', 'fora', 'dentro'].forEach(k => { $('conta-' + k).hidden = k !== q; });
const erro = t => { $('conta-erro').hidden = !t; $('conta-erro').textContent = t || ''; };

async function mudou(u) {
  const n = ++vez; erro(''); $('conta-painel').hidden = true;
  rotulo(!!u); lembra(!!u);
  if (!u) { mostra('fora'); return; }
  $('conta-nome').textContent = u.displayName || 'jogador'; $('conta-id').textContent = 'Carregando seu perfil...'; mostra('dentro');
  const r = await c.pedir('eu', {}, true); if (n !== vez) return;
  if (r.ok && r.id) { $('conta-nome').textContent = r.nm; $('conta-id').textContent = 'Seu ID: ' + r.id; }
  else if (r.ok) $('conta-id').textContent = 'Esta conta ainda não tem perfil no jogo.';
  else { $('conta-id').textContent = ''; erro(c.textoErro(r.erro)); return; }
  const a = await c.pedir('adm/lista', { tipo: 'den' }, true); if (n !== vez) return;
  $('conta-painel').hidden = !a.ok;
}

abre.onclick = async () => {
  janela.showModal(); if (c) return;
  erro(''); mostra('espera');
  try { c = await import('./conta.js?v=19'); c.quandoMudarLogin(mudou); }
  catch (e) { c = null; mostra('fora'); erro('O login não carregou. Confira sua internet e abra esta janela de novo.'); }
};
$('conta-google').onclick = async () => {
  if (!c) return; erro('');
  try { await c.entrar(); } catch (e) {
    if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) return;
    erro(e && e.code === 'auth/popup-blocked' ? 'O navegador bloqueou a janela do Google. Libere as janelas deste site e tente de novo.' : 'Não foi possível entrar com o Google. Tente de novo.');
  }
};
$('conta-deixa').onclick = () => c && c.sair();
$('conta-sai').onclick = () => janela.close();
janela.addEventListener('click', e => { if (e.target === janela) janela.close(); });

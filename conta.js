/* Smash & Stash: login Google e conversa com o servidor (usado por sac.html, denuncia.html e admin.html).
   Aqui só tem coisa pública: a configuração web do Firebase, a Site Key do Turnstile e o endereço do servidor.
   Nenhuma senha, nenhuma chave secreta e nenhum UID de ADM ficam neste arquivo. */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

const app = initializeApp({
  apiKey: 'AIzaSyDfw2w2XvMk9grkHn3FAvrcU1OgIpqwt7Y',
  authDomain: 'smash-and-stash.firebaseapp.com',
  projectId: 'smash-and-stash',
  storageBucket: 'smash-and-stash.firebasestorage.app',
  messagingSenderId: '358509211196',
  appId: '1:358509211196:web:0d92ae172b473ae0981d39'
});
export const auth = getAuth(app);
auth.languageCode = 'pt';

export const SERVIDOR = 'https://smash-and-stash.lucasbatistainacio1998.workers.dev';
export const SITE_KEY = '0x4AAAAAAG-fpzRf7VxgFHul';

/* login com Google em janela (popup): o redirect pode falhar no github.io */
export async function entrar() {
  const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
  return signInWithPopup(auth, p);
}
export function sair() { return signOut(auth); }
export function quandoMudarLogin(fn) { return onAuthStateChanged(auth, fn); }

/* mensagens de erro em português simples */
const ERROS = {
  robo: 'A verificação anti-robô não passou. Espere ela ficar verde e tente de novo.',
  espera: 'Você acabou de enviar. Espere 1 minuto para mandar outra.',
  limite: 'Você chegou ao limite de envios de hoje. Tente de novo amanhã.',
  mesmo: 'Você já denunciou esse jogador hoje. A equipe vai analisar.',
  email: 'Confira o e-mail: parece que está incompleto.',
  curto: 'Escreva um pouco mais, pelo menos algumas palavras.',
  motivo: 'Escolha pelo menos um motivo.',
  id: 'Esse ID não parece certo. Ele começa com L e tem 7 letras e números, como L4b9x2k.',
  naoexiste: 'Não achamos nenhum jogador com esse ID. Confira no perfil dele, dentro do jogo.',
  voce: 'Esse ID é o seu. Você não pode denunciar a si mesmo.',
  login: 'Seu login venceu. Entre com o Google de novo.',
  proibido: 'Esta conta não tem acesso a esta página.',
  grande: 'O texto ficou grande demais.',
  codigo: 'O link do jogo venceu (vale 10 minutos). Tudo bem, dá para preencher aqui mesmo.',
  rede: 'Não foi possível falar com o servidor. Confira sua internet e tente de novo.'
};
export function textoErro(e) { return ERROS[e] || ERROS.rede; }

/* manda um pedido para o servidor; com login, vai o token do Firebase (o servidor confere tudo) */
export async function pedir(rota, corpo, comLogin) {
  for (let tent = 0; tent < 2; tent++) {
    const h = { 'content-type': 'application/json' };
    if (comLogin) {
      const u = auth.currentUser; if (!u) return { ok: false, erro: 'login' };
      h.Authorization = 'Bearer ' + await u.getIdToken(tent > 0);
    }
    let r, j;
    try { r = await fetch(SERVIDOR + '/api/' + rota, { method: 'POST', headers: h, body: JSON.stringify(corpo || {}) }); j = await r.json(); }
    catch (e) { return { ok: false, erro: 'rede' }; }
    if (r.status === 401 && comLogin && tent === 0) continue; /* token velho: pega outro e tenta de novo */
    if (!r.ok || !j || !j.ok) return { ok: false, erro: (j && j.erro) || 'rede', status: r.status, cod: (j && j.cod) || '', passe: (j && j.passe) || '' };
    return j;
  }
  return { ok: false, erro: 'login' };
}

/* código de uso único que o jogo manda no link (#c=...): lê e tira da barra de endereço na hora */
export function lerCodigo() {
  const m = location.hash.match(/(?:^#|&)c=([a-z0-9]{16})(?:&|$)/);
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  return m ? m[1] : '';
}

/* Turnstile (anti-robô). O token vale uma vez: depois de cada envio, o widget recomeça. */
export function antiRobo(el) {
  let token = '', id = null;
  const falha = document.createElement('p'); falha.className = 'aviso erro'; falha.hidden = true; el.after(falha);
  const montar = () => {
    if (id !== null) return;
    if (!window.turnstile) { setTimeout(montar, 300); return; }
    el.textContent = ''; id = window.turnstile.render(el, { sitekey: SITE_KEY, size: el.clientWidth < 300 ? 'compact' : 'flexible', language: 'pt-br', theme: 'light',
      callback: t => { token = t; falha.hidden = true; }, 'expired-callback': () => { token = ''; }, 'error-callback': cod => { token = ''; falha.textContent = 'A verificação anti-robô falhou (código ' + cod + '). Atualize a página e tente de novo.'; falha.hidden = false; } });
  };
  montar();
  /* se o anti-robô não carregar, avisa em vez de deixar a pessoa esperando */
  setTimeout(() => { if (id === null) el.textContent = 'A verificação anti-robô não carregou. Confira sua internet, desligue o bloqueador de anúncios e abra a página de novo.'; }, 12000);
  return { token: () => token, reiniciar: () => { token = ''; try { window.turnstile.reset(id); } catch (e) {} } };
}

/* aviso de enviando / enviado / erro */
export function aviso(el, tipo, texto) {
  el.hidden = !texto; el.className = 'aviso ' + tipo; el.textContent = texto || '';
  if (texto) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

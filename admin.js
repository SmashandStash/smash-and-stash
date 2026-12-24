/* Administração. Quem decide se a conta pode entrar é o SERVIDOR, em cada ação (UID do ADM, e-mail verificado
   e login do Google). Esta página não guarda nenhum UID nem senha.
   Tudo o que os jogadores escreveram aparece com textContent (nunca innerHTML): código dentro de denúncia não roda aqui. */
import { entrar, sair, quandoMudarLogin, pedir, textoErro, aviso, auth } from './conta.js?v=19';

const $ = id => document.getElementById(id);
const av = $('aviso'), lista = $('lista');
let aba = 'den';
const NOMES_MOT = { xingamento: 'Xingamento', nome: 'Nome impróprio', foto: 'Foto imprópria', trapaca: 'Trapaça/hack', atrapalha: 'Atrapalhou o time', golpe: 'Golpe/ameaça', outro: 'Outro' };
const NOMES_ASS = { duvida: 'Dúvida', erro: 'Erro no jogo', conta: 'Minha conta', compra: 'Compra', denuncia: 'Aviso de jogador', outro: 'Outro' };

/* erros com texto próprio para o painel */
const ERROS_ADM = { voce: 'Essa é a sua conta. Você não pode punir a si mesmo.', motivo: 'Escreva o motivo, com pelo menos 3 letras.', horas: 'O servidor não aceitou esse tempo. Escolha outro.', dias: 'O servidor não aceitou esse tempo. Escolha outro.', falha: 'O servidor não conseguiu salvar. Tente de novo.' };
const erroAdm = e => ERROS_ADM[e] || textoErro(e);

/* cria elementos só com texto */
function el(tag, cls, texto) { const e = document.createElement(tag); if (cls) e.className = cls; if (texto != null) e.textContent = String(texto); return e; }
function data(t) { return t ? new Date(+t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-'; }
function botao(texto, fn) { const b = el('button', 'botao', texto); b.type = 'button'; b.onclick = async () => { b.disabled = true; try { await fn(); } finally { b.disabled = false; } }; return b; }

$('entrar').onclick = async () => {
  try { await entrar(); } catch (e) { if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') aviso($('avisoPorta'), 'erro', 'Não foi possível entrar com o Google.'); }
};
$('sair').onclick = () => sair();
$('recarregar').onclick = () => carregar();
document.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => {
  aba = b.dataset.aba; document.querySelectorAll('[data-aba]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); carregar();
});

quandoMudarLogin(async u => {
  $('porta').hidden = !!u; $('painel').hidden = true;
  lista.replaceChildren(); aviso(av, '', '');
  if (!u) return;
  aba = 'den'; document.querySelectorAll('[data-aba]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.aba === 'den')));
  const r = await pedir('adm/lista', { tipo: 'den' }, true);
  if (!r.ok) {
    $('porta').hidden = false;
    aviso($('avisoPorta'), 'erro', r.erro === 'proibido' ? 'Esta conta não tem acesso. Saindo...' : textoErro(r.erro));
    setTimeout(() => sair(), 2500); return;
  }
  $('quem').textContent = u.email || 'ADM'; $('painel').hidden = false; desenha(r.L);
});

async function carregar() {
  lista.replaceChildren();
  if (aba === 'banir') { formBanir(); return; }
  aviso(av, 'enviando', 'Carregando...');
  const pedida = aba, r = await pedir('adm/lista', { tipo: pedida }, true);
  if (pedida !== aba) return; /* trocou de aba enquanto carregava */
  if (!r.ok) { aviso(av, 'erro', erroAdm(r.erro)); return; }
  aviso(av, '', ''); desenha(r.L);
}

/* ===== ações (o servidor confere o ADM de novo em cada uma e grava no registro) ===== */
async function acao(rota, corpo, ok) {
  aviso(av, 'enviando', 'Enviando...');
  const r = await pedir(rota, corpo, true);
  if (!r.ok) { aviso(av, 'erro', erroAdm(r.erro)); return false; }
  aviso(av, 'ok', ok); await carregar(); aviso(av, 'ok', ok); return true;
}
/* ===== silenciar e banir: tempos prontos, sem digitar número ===== */
const HORAS = [[1, '1 hora'], [6, '6 horas'], [12, '12 horas'], [24, '1 dia'], [72, '3 dias'], [168, '7 dias'], [720, '30 dias'], [0, 'Para sempre']];
const DIAS = [[1, '1 dia'], [3, '3 dias'], [7, '7 dias'], [15, '15 dias'], [30, '30 dias'], [0, 'Para sempre']];
const MOTIVOS = ['Xingamento ou ofensa', 'Spam no chat', 'Nome ou foto imprópria', 'Trapaça ou hack', 'Golpe ou ameaça'];
const tempo = (L, v) => (L.find(x => x[0] === v) || [0, ''])[1];
let castigo = null;
function chips(onde, itens, nome) {
  onde.replaceChildren(...itens.map(([v, t]) => { const l = el('label'), r = el('input'); r.type = 'radio'; r.name = nome; r.value = String(v); l.append(r, document.createTextNode(t)); return l; }));
}
function abrePunir(tipo, alvo, nome) {
  const mudo = tipo === 'mudo'; castigo = { mudo, alvo, nome: nome || '' };
  $('punirT').textContent = mudo ? 'Silenciar chat' : 'Banir jogador';
  $('punirQuem').textContent = (nome ? nome + ' (' + alvo + ')' : alvo);
  $('punirOque').textContent = mudo ? 'Ele continua jogando, só não consegue escrever no chat.' : 'Ele não consegue jogar online até o prazo acabar.';
  chips($('punirTempo'), mudo ? HORAS : DIAS, 'tempo'); $('punirMotivo').value = '';
  $('punirVai').textContent = mudo ? 'Silenciar' : 'Banir'; aviso($('punirAviso'), '', ''); $('punir').showModal();
}
const banir = (alvo, nome) => abrePunir('ban', alvo, nome), silenciar = (alvo, nome) => abrePunir('mudo', alvo, nome);
$('punirProntos').append(...MOTIVOS.map(m => { const b = el('button', '', m); b.type = 'button'; b.onclick = () => { $('punirMotivo').value = m; aviso($('punirAviso'), '', ''); }; return b; }));
$('punirForm').addEventListener('input', () => aviso($('punirAviso'), '', ''));
$('punirSai').onclick = () => $('punir').close();
$('punirForm').onsubmit = async e => {
  e.preventDefault(); const p = castigo, m = document.querySelector('#punirTempo input:checked'), motivo = $('punirMotivo').value.trim(), pa = $('punirAviso');
  if (!m) { aviso(pa, 'erro', 'Escolha o tempo.'); return; }
  if (motivo.length < 3) { aviso(pa, 'erro', 'Escreva o motivo.'); return; }
  const n = Number(m.value), quem = p.nome || p.alvo, t = tempo(p.mudo ? HORAS : DIAS, n).toLowerCase();
  if (n === 0 && !confirm((p.mudo ? 'Silenciar ' : 'Banir ') + quem + ' PARA SEMPRE?')) return;
  const b = $('punirVai'); b.disabled = true; aviso(pa, 'enviando', 'Enviando...');
  const r = p.mudo ? await pedir('adm/mudo', { alvo: p.alvo, nome: p.nome, horas: n, motivo }, true) : await pedir('adm/ban', { alvo: p.alvo, nome: p.nome, dias: n, motivo }, true);
  b.disabled = false;
  if (!r.ok) { aviso(pa, 'erro', erroAdm(r.erro)); return; }
  $('punir').close(); const ok = quem + (p.mudo ? ' foi silenciado ' : ' foi banido ') + (n ? 'por ' + t : t) + '.';
  await carregar(); aviso(av, 'ok', ok);
};
async function apagar(k, oque) {
  const mot = prompt('Por que apagar ' + oque + '? (fica no registro)', 'Já resolvido'); if (mot === null) return;
  if (!confirm('Apagar ' + oque + ' de vez? Não dá para desfazer.')) return;
  await acao('adm/apaga', { k, motivo: mot }, 'Apagado.');
}
async function verChat(id, caixa) {
  caixa.replaceChildren(el('p', 'meta', 'Procurando conversas de ' + id + '...'));
  const r = await pedir('adm/chat', { id }, true);
  caixa.replaceChildren();
  if (!r.ok) { caixa.append(el('p', 'meta', textoErro(r.erro))); return; }
  if (!r.L.length) { caixa.append(el('p', 'meta', 'Nenhuma conversa guardada desse ID (as conversas ficam 30 dias).')); return; }
  for (const c of r.L) { caixa.append(el('p', 'meta', data(c.t) + ' · sala ' + (c.sala || '-'))); caixa.append(el('div', 'tx', c.msgs)); }
}

/* ===== desenho das listas ===== */
function desenha(L) {
  lista.replaceChildren();
  if (!L || !L.length) { lista.append(el('p', 'vazio', 'Nada por aqui. Tudo tranquilo!')); return; }
  if (aba === 'ban' || aba === 'mudo') L = semRepetir(L);
  for (const x of L) lista.append(({ den: itemDen, jogo: itemJogo, sac: itemSac, ban: itemBan, mudo: itemBan, log: itemLog })[aba](x));
}
function caixa(x) { const c = el('article', 'item' + (x.st === 'novo' ? ' novo' : '')); return c; }
function itemDen(x) {
  const c = caixa(x), cab = el('div', 'cab');
  cab.append(el('span', '', 'Denunciado: ' + x.alvoNm + ' (' + x.alvo + ')'), el('span', 'tag ' + (x.st === 'novo' ? 'n' : 'v'), x.st === 'novo' ? 'nova' : 'analisada'));
  c.append(cab, el('p', 'meta', data(x.t) + ' · por ' + (x.deNm || '-') + (x.deId ? ' (' + x.deId + ')' : '')));
  c.append(el('p', '', 'Motivos: ' + (x.motivos || []).map(m => NOMES_MOT[m] || m).join(', ')), el('div', 'tx', x.texto));
  const chat = el('div'), ac = el('div', 'acoes');
  ac.append(
    botao(x.st === 'novo' ? 'Marcar analisada' : 'Voltar para nova', () => acao('adm/marca', { k: x.k, st: x.st === 'novo' ? 'analisado' : 'novo' }, 'Pronto.')),
    botao('Ver conversas', () => verChat(x.alvo, chat)),
    botao('Silenciar chat', () => silenciar(x.alvo, x.alvoNm)),
    botao('Banir', () => banir(x.alvo, x.alvoNm)),
    botao('Apagar', () => apagar(x.k, 'esta denúncia')));
  c.append(ac, chat); return c;
}
function itemJogo(x) {
  const c = caixa({ st: 'novo' });
  let d = {}; try { d = JSON.parse(x.dados || '{}'); } catch (e) {}
  const idj = (d && (d.id || d.alvoId)) || x.alvo;
  c.append(el('div', 'cab', 'Denunciado: ' + (x.alvoNm || '-') + ' (' + x.alvo + ')'), el('p', 'meta', data(x.t) + ' · enviada de dentro do jogo'));
  c.append(el('p', '', 'Motivos: ' + x.motivos));
  if (x.dados) c.append(el('div', 'tx', x.dados));
  const chat = el('div'), ac = el('div', 'acoes');
  ac.append(botao('Ver conversas', () => verChat(String(idj), chat)), botao('Silenciar chat', () => silenciar(x.alvo, x.alvoNm)), botao('Banir', () => banir(x.alvo, x.alvoNm)), botao('Apagar', () => apagar(x.k, 'esta denúncia do jogo')));
  c.append(ac, chat); return c;
}
function itemSac(x) {
  const c = caixa(x), cab = el('div', 'cab');
  cab.append(el('span', '', NOMES_ASS[x.assunto] || x.assunto), el('span', 'tag ' + (x.ver ? 'v' : 'n'), x.ver === 'jogo' ? 'verificado (aberto pelo jogo)' : x.ver === 'login' ? 'verificado (login Google)' : 'não verificado'),
    el('span', 'tag ' + (x.st === 'novo' ? 'n' : 'v'), x.st === 'novo' ? 'nova' : 'respondida'));
  c.append(cab, el('p', 'meta', data(x.t) + ' · ' + x.email + ' · ID ' + (x.id || '-') + (x.idDig ? ' (digitou ' + x.idDig + ')' : '')));
  if (!x.ver && x.assunto === 'denuncia') c.append(el('p', 'meta', 'Aviso sem login: serve só para investigar, não é prova.'));
  c.append(el('div', 'tx', x.msg));
  const ac = el('div', 'acoes'), resp = el('a', 'botao', 'Responder por e-mail');
  resp.href = 'mailto:' + encodeURIComponent(x.email) + '?subject=' + encodeURIComponent('Smash & Stash: resposta da equipe');
  ac.append(resp, botao(x.st === 'novo' ? 'Marcar respondida' : 'Voltar para nova', () => acao('adm/marca', { k: x.k, st: x.st === 'novo' ? 'analisado' : 'novo' }, 'Pronto.')),
    botao('Apagar', () => apagar(x.k, 'esta mensagem')));
  c.append(ac); return c;
}
/* o servidor manda uma linha para o ID e outra para a conta Google da mesma pessoa: mostra só a do ID */
const ehId = k => /^L[a-z0-9]{3,11}$/i.test(k);
function semRepetir(L) {
  return L.filter(x => ehId(x.k) || !L.some(y => y !== x && ehId(y.k) && y.nome === x.nome && y.motivo === x.motivo && String(y.ate) === String(x.ate) && Math.abs(y.t - x.t) < 5000));
}
function falta(ate) {
  const m = Math.max(0, Math.ceil((ate - Date.now()) / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
  return d ? d + ' d ' + h + ' h' : h ? h + ' h ' + m % 60 + ' min' : m + ' min';
}
function itemBan(x) {
  const c = caixa({}), mudo = aba === 'mudo';
  const dia = /^\d{4}-\d\d-\d\d$/.test(x.ate) ? x.ate.split('-').reverse().join('/') : x.ate;
  const fim = x.ate === 'sempre' ? 'para sempre' : mudo ? 'até ' + data(x.ate) + ' (faltam ' + falta(+x.ate) + ')' : 'até ' + dia;
  c.append(el('div', 'cab', (x.nome || 'Jogador') + ' (' + x.k + ')'), el('p', 'meta', 'Desde ' + data(x.t) + ' · ' + fim), el('div', 'tx', x.motivo));
  const ac = el('div', 'acoes'), oque = mudo ? 'silenciamento' : 'banimento';
  if (mudo) ac.append(botao('Mudar prazo', () => silenciar(x.k, x.nome)));
  ac.append(botao('Tirar ' + oque, async () => {
    const mot = prompt('Por que tirar o ' + oque + '? (fica no registro)', 'Engano'); if (mot === null) return;
    if (!confirm('Tirar o ' + oque + ' de ' + (x.nome || x.k) + '?')) return;
    await acao(mudo ? 'adm/desmudo' : 'adm/desban', { alvo: x.k, motivo: mot }, mudo ? 'Silenciamento tirado.' : 'Banimento tirado.');
  }));
  c.append(ac); return c;
}
function itemLog(x) {
  const c = caixa({});
  c.append(el('div', 'cab', data(x.t) + ' · ' + x.acao), el('p', 'meta', [x.nome, x.alvo, x.acao === 'silenciou' ? 'tempo: ' + (tempo(HORAS, Number(x.horas)) || x.horas + ' h').toLowerCase() : x.acao === 'baniu' ? 'tempo: ' + (Number(x.dias) ? x.dias + ' dia(s)' : 'para sempre') : '', x.motivo ? 'motivo: ' + x.motivo : ''].filter(Boolean).join(' · ')));
  return c;
}
function formBanir() {
  const c = el('div', 'ficha');
  const lb = el('label', '', 'ID do jogador (começa com L)'), inp = el('input'); inp.type = 'text'; inp.maxLength = 60; inp.placeholder = 'L4b9x2k'; lb.append(inp);
  const vai = fn => () => { const v = inp.value.trim(); if (!v) { aviso(av, 'erro', textoErro('id')); return; } fn(v, ''); };
  c.append(lb, botao('Silenciar chat', vai(silenciar)), botao('Banir', vai(banir)));
  lista.append(c);
}

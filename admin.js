/* Administração. Quem decide se a conta pode entrar é o SERVIDOR, em cada ação (UID do ADM, e-mail verificado
   e login do Google). Esta página não guarda nenhum UID nem senha.
   Tudo o que os jogadores escreveram aparece com textContent (nunca innerHTML): código dentro de denúncia não roda aqui. */
import { entrar, sair, quandoMudarLogin, pedir, textoErro, aviso, auth } from './conta.js?v=19';

const $ = id => document.getElementById(id);
const av = $('aviso'), lista = $('lista');
let aba = 'den';
const NOMES_MOT = { xingamento: 'Xingamento', nome: 'Nome impróprio', foto: 'Foto imprópria', trapaca: 'Trapaça/hack', atrapalha: 'Atrapalhou o time', golpe: 'Golpe/ameaça', outro: 'Outro' };
const NOMES_ASS = { duvida: 'Dúvida', erro: 'Erro no jogo', conta: 'Minha conta', compra: 'Compra', denuncia: 'Aviso de jogador', outro: 'Outro' };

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
  if (!r.ok) { aviso(av, 'erro', textoErro(r.erro)); return; }
  aviso(av, '', ''); desenha(r.L);
}

/* ===== ações (o servidor confere o ADM de novo em cada uma e grava no registro) ===== */
async function acao(rota, corpo, ok) {
  aviso(av, 'enviando', 'Enviando...');
  const r = await pedir(rota, corpo, true);
  if (!r.ok) { aviso(av, 'erro', textoErro(r.erro)); return false; }
  aviso(av, 'ok', ok); await carregar(); aviso(av, 'ok', ok); return true;
}
async function banir(alvo, nome) {
  const d = prompt('Banir ' + (nome || alvo) + ' por quantos dias?\nEscreva 1, 3, 7, 30... ou 0 para sempre.', '3'); if (d === null) return;
  /* só aceita número: texto errado não pode virar banimento para sempre */
  if (!/^\d{1,4}$/.test(d.trim())) { aviso(av, 'erro', 'Escreva só o número de dias, como 3. Use 0 para banir para sempre.'); return; }
  const dias = Number(d.trim());
  const mot = prompt('Motivo do banimento (aparece para o jogador e fica no registro):', 'Quebra das regras'); if (mot === null) return;
  if (mot.trim().length < 3) { aviso(av, 'erro', 'Escreva um motivo.'); return; }
  if (!confirm('Confirmar: banir ' + (nome || alvo) + ' (' + alvo + ') ' + (dias ? 'por ' + dias + ' dia(s)' : 'PARA SEMPRE') + '?\nMotivo: ' + mot)) return;
  await acao('adm/ban', { alvo, nome, dias, motivo: mot.trim() }, (nome || alvo) + ' foi banido.');
}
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
  for (const x of L) lista.append(({ den: itemDen, jogo: itemJogo, sac: itemSac, ban: itemBan, log: itemLog })[aba](x));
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
  ac.append(botao('Ver conversas', () => verChat(String(idj), chat)), botao('Banir', () => banir(x.alvo, x.alvoNm)), botao('Apagar', () => apagar(x.k, 'esta denúncia do jogo')));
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
function itemBan(x) {
  const c = caixa({});
  c.append(el('div', 'cab', (x.nome || 'Jogador') + ' (' + x.k + ')'), el('p', 'meta', 'Desde ' + data(x.t) + ' · até ' + (x.ate === 'sempre' ? 'sempre' : x.ate)), el('div', 'tx', x.motivo));
  const ac = el('div', 'acoes');
  ac.append(botao('Tirar banimento', async () => {
    const mot = prompt('Por que tirar o banimento? (fica no registro)', 'Engano'); if (mot === null) return;
    if (!confirm('Tirar o banimento de ' + (x.nome || x.k) + '?')) return;
    await acao('adm/desban', { alvo: x.k, motivo: mot }, 'Banimento tirado.');
  }));
  c.append(ac); return c;
}
function itemLog(x) {
  const c = caixa({});
  c.append(el('div', 'cab', data(x.t) + ' · ' + x.acao), el('p', 'meta', [x.nome, x.alvo, x.dias ? 'dias: ' + x.dias : '', x.motivo ? 'motivo: ' + x.motivo : ''].filter(Boolean).join(' · ')));
  return c;
}
function formBanir() {
  const c = el('div', 'ficha');
  const lb = el('label', '', 'ID do jogador (começa com L)'), inp = el('input'); inp.type = 'text'; inp.maxLength = 60; inp.placeholder = 'L4b9x2k'; lb.append(inp);
  c.append(lb, botao('Banir este ID', () => { const v = inp.value.trim(); if (!v) { aviso(av, 'erro', textoErro('id')); return; } return banir(v, ''); }));
  lista.append(c);
}

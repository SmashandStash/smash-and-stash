/* Buscar jogador. Os dados vêm do servidor, que só devolve quem escolheu mostrar o perfil.
   Nome, ID e tudo que vem do servidor passa por limpa() antes de entrar na página: código dentro de nome não roda. */
(() => {
const SERVIDOR = 'https://smash-and-stash.lucasbatistainacio1998.workers.dev', $ = i => document.getElementById(i), campo = document.querySelector('.busca input');
const HEROI = { aldeao: 'Chip', bento: 'Atlas', urso: 'Bjorn', arqueira: 'Diana', luma: 'Flora', rolando: 'Cid', faisca: 'Vulko', sombra: 'Nix', maga: 'Íris' }, MAPA = { classico: 'Clássico', natal: 'Natal' };
const limpa = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), n = v => { v = Math.round(+v); return v > 0 ? v : 0; }, num = v => n(v).toLocaleString('pt-BR');
const tempo = s => { s = n(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, um = (q, a, b) => num(q) + ' ' + (n(q) === 1 ? a : b);
const tem = h => Object.prototype.hasOwnProperty.call(HEROI, h), nomeH = h => tem(h) ? HEROI[h] : 'Outro herói', nomeJ = x => x.nm || 'Jogador';
/* quem usa um ícone do jogo no lugar do herói aparece com a primeira letra do nome */
const rosto = (h, nm) => tem(h) ? '<div class="rosto"><img src="r-' + h + '.webp" alt=""></div>' : '<div class="rosto letra" aria-hidden="true">' + limpa([...String(nm || '?')][0].toUpperCase()) + '</div>';
const hoje = d => new Date(Date.now() - d * 864e5).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
const dia = d => { if (d === hoje(0)) return 'hoje'; if (d === hoje(1)) return 'ontem'; const p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ''); return p ? p[3] + '/' + p[2] : ''; };
async function pede(rota, corpo) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(SERVIDOR + '/api/jogador/' + rota, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo), signal: c.signal }), j = await r.json(); return j && j.ok ? j : { ok: false, erro: (j && j.erro) || 'rede' }; }
  catch (e) { return { ok: false, erro: 'rede' }; } finally { clearTimeout(t); }
}
const linha = (x, pos) => '<button class="pessoa" type="button" data-id="' + limpa(x.id) + '"><span class="pos">' + pos + '</span>' + rosto(x.ic, x.nm) + '<span><b>' + limpa(nomeJ(x)) + '</b><span class="menor">ID ' + limpa(x.id) + '</span></span><span>' + um(x.tr, 'troféu', 'troféus') + '</span></button>';
const nada = (t, x) => '<div class="nada"><b>' + t + '</b>' + x + '</div>';
const ERRO = { espera: ['Muitas buscas seguidas', 'Espere um minuto e tente de novo.'], rede: ['Não deu para carregar', 'Confira sua internet e tente de novo daqui a pouco.'], naoexiste: ['Jogador não encontrado', 'Confira o nome ou o ID. A pessoa também pode ter escolhido não mostrar o perfil.'], busca: ['Nome curto ou longo demais', 'Escreva de 2 a 20 letras.'] };
function lista(titulo, html) { $('tit').textContent = titulo; $('quem').innerHTML = html; $('pessoas').hidden = false; }
const erro = e => lista('Resultado da busca', nada(...(ERRO[e] || ERRO.rede)));

function partida(p, eu, i) {
  const r = !p.venceu ? 'n0' : p.venceu === p.time ? 'g' : 'p', outro = p.time === 'azul' ? 'vermelho' : 'azul', J = Array.isArray(p.jog) ? p.jog : [];
  const gente = (x, sou) => '<div' + (sou ? ' class="eu"' : '') + '>' + rosto(x.h, x.nm) + '<span class="n">' + limpa(nomeJ(x)) + '</span><span>' + n(x.ab) + ' / ' + n(x.mo) + ' / ' + n(x.as) + '</span></div>';
  const time = c => '<div class="time' + (c === 'vermelho' ? ' v' : '') + '"><h3>Time ' + c + (p.venceu ? ': ' + (p.venceu === c ? 'venceu' : 'perdeu') : '') + '</h3>' + (c === p.time ? gente({ h: p.h, nm: eu, ab: p.ab, mo: p.mo, as: p.as }, true) : '') + J.filter(x => x.time === c).map(x => gente(x)).join('') + '</div>';
  return '<details class="partida ' + r + '"' + (i ? '' : ' open') + '><summary><div class="quando"><div class="res">' + { g: 'Vitória', p: 'Derrota', n0: 'Sem vencedor' }[r] + '</div><div class="menor">' + dia(p.dia) + '</div></div>' + rosto(p.h, eu) + '<div class="meio"><div class="kda" title="Abates, mortes e ajudas">' + n(p.ab) + ' / ' + n(p.mo) + ' / ' + n(p.as) + '</div><div class="menor">' + nomeH(p.h) + ', ' + tempo(p.seg) + (MAPA[p.mapa] ? ', mapa ' + MAPA[p.mapa] : '') + '</div></div><div class="selos">' + (p.mvp ? '<span class="mvp">MVP</span>' : '') + '</div></summary><div class="times">' + time(p.time === 'vermelho' ? 'vermelho' : 'azul') + time(outro) + '</div></details>';
}
function perfil(x) {
  const t = x.temp || {}, pj = n(t.pj), media = v => pj ? (n(v) / pj).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : '0', nm = nomeJ(x);
  $('p-rosto').innerHTML = rosto(x.ic, x.nm); $('p-nome').textContent = nm; $('p-id').textContent = 'ID ' + (x.id || ''); document.title = nm + ' | Smash & Stash: Village Battle';
  $('p-tr').innerHTML = '<b class="o">' + um(x.tr, 'troféu', 'troféus') + '</b>' + (n(x.pos) ? '<b>' + n(x.pos) + 'º entre os perfis do site</b>' : '');
  $('num').innerHTML = pj ? [[Math.round(n(t.v) / pj * 100) + '%', 'Vitórias (' + num(t.v) + ' de ' + num(pj) + ')'], [num(t.mvp), 'Vezes MVP'], [media(t.ab) + ' / ' + media(t.mo) + ' / ' + media(t.as), 'Média de abates, mortes e ajudas'], [tempo(n(t.seg) / pj), 'Duração média da partida']].map(q => '<div><b>' + q[0] + '</b><span>' + q[1] + '</span></div>').join('') : '<p class="vazia" style="grid-column:1/-1">Nenhuma partida online nesta temporada.</p>';
  const H = (Array.isArray(x.her) ? x.her : []).filter(h => n(h.pj)).sort((a, b) => b.pj - a.pj).slice(0, 5);
  $('her').innerHTML = H.map(h => { const v = Math.min(100, Math.round(n(h.v) / n(h.pj) * 100)); return '<div class="heroi">' + rosto(h.h, nomeH(h.h)) + '<div><b>' + nomeH(h.h) + '</b><div class="menor">' + um(h.pj, 'partida', 'partidas') + '</div></div><div class="taxa">' + v + '% vitórias<i style="--v:' + v + '%"></i></div></div>'; }).join('') || '<p class="vazia">Ainda não jogou online nesta temporada.</p>';
  $('par').innerHTML = (Array.isArray(x.part) ? x.part : []).map((p, i) => partida(p, nm, i)).join('') || '<p class="vazia">Nenhuma partida online nos últimos 40 dias.</p>';
  campo.value = nm; $('ficha').hidden = false;
}
/* top: mostra 10 e um botão para abrir o resto */
const topo = L => { const h = L.map((x, i) => linha(x, n(x.pos) || i + 1)); return h.slice(0, 10).join('') + (h.length > 10 ? '<div id="resto" hidden>' + h.slice(10).join('') + '</div><div class="mais"><button class="botao" type="button" id="mais">Ver os ' + h.length + '</button></div>' : ''); };
document.addEventListener('click', e => { if (e.target.id !== 'mais') return; $('resto').hidden = false; e.target.parentNode.remove(); $('resto').querySelector('button').focus(); });
/* três telas: início, resultado e perfil. O endereço guarda qual é, então Voltar e o link copiado funcionam */
let vez = 0, procura = '', achados = null;
async function abre() {
  const v = ++vez, h = location.hash.slice(1), id = /^id-([A-Za-z0-9_-]{2,40})$/.exec(h), b = h === 'busca' && procura, ini = !id && !b;
  document.body.classList.toggle('inicio', ini); $('ficha').hidden = $('pessoas').hidden = true; $('espera').hidden = false; document.title = 'Buscar jogador | Smash & Stash: Village Battle';
  if (!id) campo.value = b || ''; scrollTo(0, 0);
  const r = id ? await pede('perfil', { id: id[1] }) : b ? achados || await pede('busca', { q: b }) : await pede('topo', {});
  achados = null; if (v !== vez) return; $('espera').hidden = true;
  if (id) { if (r.ok) perfil(r); else erro(r.erro); }
  else if (b) { if (!r.ok) erro(r.erro); else lista(r.L.length ? 'Jogadores encontrados' : 'Resultado da busca', r.L.length ? r.L.map(x => linha(x, '')).join('') : nada(...ERRO.naoexiste)); }
  else lista('Mais troféus', r.ok ? r.L.length ? topo(r.L) : nada('Seja o primeiro da lista', 'Ainda não tem nenhum perfil aqui.') : nada(...ERRO.rede));
}
const vai = x => { if (location.hash === '#' + x) abre(); else location.hash = x; };
async function busca(q) {
  q = q.trim(); if (!q) { campo.focus(); return; }
  procura = q; campo.blur(); if ([...q].length < 2 || [...q].length > 20) { achados = { ok: false, erro: 'busca' }; vai('busca'); return; }
  const v = ++vez; $('ficha').hidden = $('pessoas').hidden = true; $('espera').hidden = false; document.body.classList.remove('inicio');
  const r = await pede('busca', { q }); if (v !== vez) return; achados = r;
  if (r.ok && r.L.length === 1) { achados = null; vai('id-' + r.L[0].id); } else vai('busca');
}
document.querySelector('.busca').onsubmit = e => { e.preventDefault(); busca(campo.value); };
$('quem').onclick = e => { const b = e.target.closest('.pessoa'); if (b) vai('id-' + b.dataset.id); };
$('copiar').onclick = async () => { const b = $('copiar'); try { await navigator.clipboard.writeText(location.href); b.textContent = 'Copiado!'; } catch (e) { b.textContent = 'Não deu para copiar'; } setTimeout(() => { b.textContent = 'Copiar link'; }, 1800); };
addEventListener('hashchange', abre);
/* veio da barrinha da página inicial */
let q0 = ''; try { q0 = sessionStorage.getItem('sas-busca') || ''; sessionStorage.removeItem('sas-busca'); } catch (e) {}
if (q0 && !location.hash) busca(q0); else abre();
})();

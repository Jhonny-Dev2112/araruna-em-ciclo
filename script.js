'use strict';

// Transcrição da tabela da página 5 do trabalho acadêmico. Índices: segunda = 0, sábado = 5.
// Para atualizar o calendário, altere os arrays abaixo após confirmação municipal.
const roteiros = [
  [ // Caminhão 1
    ['Centro', 'Alessia', 'Descendo Genésio', 'Foça Transbordo'], // Segunda
    ['São Vicente', 'Nova Brasil', 'São Geraldo'], // Terça
    ['Centro', 'Alessia', 'Genésio Baixo'], // Quarta
    ['Centro', 'Pinduca', 'Cecom', 'Cofama fábrica'], // Quinta
    ['Alessia', 'Centro', 'Genésio Baixo'], // Sexta
    ['Centro'], // Sábado
  ],
  [ // Caminhão 2
    ['Primavera', 'Paralela Coamo', 'Zanuto', 'Esperança'], // Segunda
    ['Araucária', 'Kielse', 'Vitória', 'San Marino', 'Beija flor', 'Lirial', 'Cidade alta', 'Cofama conjunto', 'Parque industrial', 'Assoc. Rorato', 'Beach Tenis'], // Terça
    ['Primavera', 'Paralela Coamo', 'Zanuto', 'Esperança'], // Quarta
    ['Araucária', 'Kielse', 'Vitória', 'San Marino', 'Beija flor', 'Lirial', 'Cidade alta', 'Cofama conjunto'], // Quinta
    ['Primavera', 'Paralela Coamo', 'Zanuto', 'Esperança'], // Sexta
    ['Araucária', 'Kielse', 'San Marino', 'Vitória', 'Beija flor', 'Cidade alta', 'Parque Industrial', 'Assoc. Rorato', 'Rorato', 'Beach Tenis'], // Sábado
  ],
];
// Nomes completos conforme descrição na página 4; os nomes originais também são pesquisáveis.
const nomes = {
  'Alessia': ['Jardim Alessia', 'Bairro'],
  'Primavera': ['Jardim Primavera e Jardim Village', 'Bairro'],
  'Zanuto': ['Jardim Orlando Zanutto', 'Bairro'],
  'Esperança': ['Jardim Esperança', 'Bairro'],
  'Araucária': ['Jardim Araucária', 'Bairro'],
  'Kielse': ['Jardim Kielse', 'Bairro'],
  'Vitória': ['Jardim Vitória', 'Bairro'],
  'Beija flor': ['Jardim Beija-Flor', 'Bairro'],
  'Cidade alta': ['Jardim Cidade Alta', 'Bairro'],
  'Cofama conjunto': ['Cofama Conjunto', 'Bairro'],
  'Parque industrial': ['Parque Industrial', 'Bairro'],
  'San Marino': ['San Marino', 'Bairro'],
  'Centro': ['Centro', 'Bairro'],
  'São Vicente': ['São Vicente', 'Distrito'],
  'Nova Brasil': ['Nova Brasil', 'Distrito'],
  'São Geraldo': ['São Geraldo', 'Distrito'],
  'Lirial': ['Lirial de São Luiz', 'Distrito'],
  'Cofama fábrica': ['Cofama Fábrica', 'Ponto de referência'],
  'Assoc. Rorato': ['Associação Rorato', 'Ponto de referência'],
  'Beach Tenis': ['Beach Tênis', 'Ponto de referência']
};
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const lookup = new Map(Object.entries(nomes).map(([key, value]) => [normalize(key), value]));
const grouped = new Map();
roteiros.forEach((route, r) => route.forEach((places, d) => places.forEach(raw => {
  const id = `${r}-${normalize(raw)}`;
  if (!grouped.has(id)) {
    const [nome, tipo] = lookup.get(normalize(raw)) || [raw, 'Ponto de referência'];
    grouped.set(id, {
      nome,
      tipo,
      raw,
      rota: r + 1,
      dias: []
    });
  }
  const entry = grouped.get(id);
  if (!entry.dias.includes(d)) entry.dias.push(d);
})));
const locais = [...grouped.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
const dias = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
const curtos = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const $ = id => document.getElementById(id);
const search = $('search'),
  results = $('results'),
  clear = $('clear'),
  more = $('show-more');
let day = -1,
  view = 'cards',
  expanded = false;
// O cálculo considera a data civil de Araruna, independentemente do fuso do dispositivo.
function todayIndex() {
  const wk = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'America/Sao_Paulo'
  }).format(new Date());
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(wk);
}
function nextPickup(entry) {
  const today = todayIndex();
  let offset = 0;
  while (offset < 7 && !entry.dias.includes((today + offset) % 7)) offset++;
  if (offset === 0) return 'Hoje';
  if (offset === 1) return 'Amanhã';
  return `${dias[(today + offset) % 7]}`;
}
function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}
function card(entry, i) {
  const node = el('article', 'result-card');
  const top = el('div', 'card-top');
  top.append(el('span', `route-tag r${entry.rota}`, `ROTEIRO ${entry.rota}`), el('span', 'card-index', String(i + 1).padStart(2, '0')));
  node.append(top, el('h3', '', entry.nome), el('div', 'card-type', entry.tipo));
  const week = el('div', 'week');
  week.setAttribute('aria-label', 'Dias de coleta');
  dias.forEach((d, index) => {
    const active = entry.dias.includes(index);
    const item = el('div', `day${active ? ' active' : ''}`);
    item.setAttribute('aria-label', `${d}: ${active ? 'coleta prevista' : 'sem coleta indicada'}`);
    item.append(el('span', '', curtos[index]), el('strong', '', active ? '✓' : '—'));
    week.append(item);
  });
  node.append(week);
  const next = el('p', 'next');
  const dot = el('span', 'dot');
  dot.setAttribute('aria-hidden', 'true');
  const text = el('span');
  text.append(el('b', '', 'Previsão: '), document.createTextNode(nextPickup(entry)));
  next.append(dot, text);
  node.append(next);
  return node;
}
function table(entries) {
  const wrapper = el('div', 'table-wrap');
  wrapper.tabIndex = 0;
  wrapper.setAttribute('aria-label', 'Tabela de dias de coleta, deslize horizontalmente se necessário');
  const table = el('table', 'data-table');
  table.append(el('caption', '', 'Roteiro semanal de coleta seletiva'));
  const head = el('thead'),
    row = el('tr');
  ['Local', 'Roteiro', ...curtos].forEach(label => {
    const cell = el('th', '', label);
    cell.scope = 'col';
    row.append(cell);
  });
  head.append(row);
  table.append(head);
  const body = el('tbody');
  entries.forEach(entry => {
    const row = el('tr');
    const name = el('th', '', entry.nome);
    name.scope = 'row';
    row.append(name, el('td', '', String(entry.rota)));
    dias.forEach((d, i) => {
      const active = entry.dias.includes(i);
      const cell = el('td', active ? 'yes' : 'no', active ? '✓' : '—');
      cell.setAttribute('aria-label', `${d}: ${active ? 'coleta prevista' : 'sem coleta indicada'}`);
      row.append(cell);
    });
    body.append(row);
  });
  table.append(body);
  wrapper.append(table);
  return wrapper;
}
// Aceita a grafia da tabela, o nome completo e formas usadas pelos moradores.
const abreviacoes = new Map(Object.entries({
  jd: 'jardim', jdm: 'jardim', jard: 'jardim', pq: 'parque', pque: 'parque',
  conj: 'conjunto', dist: 'distrito', assoc: 'associacao', fab: 'fabrica'
}));
const alternativas = {
  'Lirial': 'São Luís Lirial de São Luís',
  'Primavera': 'Jardim Vilage',
  'Foça Transbordo': 'Fossa Transbordo'
};
function termosBusca(texto) {
  return normalize(texto)
    .replace(/\bs (?=lui|ger|vic)/g, 'sao ')
    .split(' ').map(t => abreviacoes.get(t) || t).join(' ');
}
const indice = new Map(locais.map(local => {
  const nomes = [local.nome, local.raw, alternativas[local.raw] || '', local.tipo];
  const chaves = nomes.flatMap(nome => {
    const t = termosBusca(nome);
    return [normalize(nome), t, t.replace(/ /g, '')];
  });
  return [local, chaves.join(' ')];
}));

function render() {
  const q = termosBusca(search.value);
  const palavras = q.split(' ');
  const entries = locais.filter(entry =>
    (day === -1 || entry.dias.includes(day)) &&
    palavras.every(p => indice.get(entry).includes(p))
  );
  clear.hidden = !search.value;
  $('result-count').textContent = `${entries.length} ${entries.length === 1 ? 'local encontrado' : 'locais encontrados'}${day >= 0 ? ' • ' + dias[day] : ''}`;
  results.replaceChildren();
  const limit = !expanded && !q && day === -1 && view === 'cards' ? 6 : entries.length;
  more.hidden = entries.length <= limit;
  if (!entries.length) {
    const empty = el('div', 'empty');
    empty.append(el('strong', '', 'Nenhum local encontrado'), el('p', '', 'Tente outro nome ou selecione todos os dias.'));
    const reset = el('button', 'outline', 'Limpar filtros');
    reset.type = 'button';
    reset.addEventListener('click', () => {
      search.value = '';
      setDay(-1);
      search.focus();
    });
    empty.append(reset);
    results.append(empty);
    return;
  }
  if (view === 'table') results.append(table(entries));else entries.slice(0, limit).forEach((entry, i) => results.append(card(entry, i)));
}
function setDay(index) {
  day = index;
  expanded = false;
  document.querySelectorAll('#day-buttons button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.day) === day)));
  render();
}
['Todos', ...curtos.slice(0, 6)].forEach((label, i) => {
  const btn = el('button', '', label);
  btn.type = 'button';
  btn.dataset.day = i - 1;
  btn.setAttribute('aria-pressed', String(i === 0));
  btn.setAttribute('aria-label', i === 0 ? 'Todos os dias' : dias[i - 1]);
  btn.addEventListener('click', () => setDay(i - 1));
  $('day-buttons').append(btn);
});
search.addEventListener('input', () => {
  expanded = false;
  render();
});
clear.addEventListener('click', () => {
  search.value = '';
  expanded = false;
  render();
  search.focus();
});
more.addEventListener('click', () => {
  expanded = true;
  render();
  const firstNew = results.children[6];
  if (firstNew) {
    firstNew.tabIndex = -1;
    firstNew.focus({
      preventScroll: true
    });
  }
});
function setView(mode) {
  view = mode;
  $('cards-view').setAttribute('aria-pressed', String(mode === 'cards'));
  $('table-view').setAttribute('aria-pressed', String(mode === 'table'));
  render();
}
$('cards-view').addEventListener('click', () => setView('cards'));
$('table-view').addEventListener('click', () => setView('table'));
render();
document.querySelector('form[role=search]').addEventListener('submit', event => {
  event.preventDefault();
  render();
  const bar = document.querySelector('.results-bar');
  bar.focus({
    preventScroll: true
  });
  bar.scrollIntoView();
});

// Atualiza a previsão caso o site fique aberto durante a virada do dia.
let dataAtual = todayIndex();
setInterval(() => {
  if (dataAtual !== todayIndex()) {
    dataAtual = todayIndex();
    render();
  }
}, 60000);

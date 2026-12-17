'use strict';
(() => {
const feedback = $('feedback');
const enviar = $('enviar');

const criterios = ['Interatividade', 'Facilidade de uso', 'Visual do site'];
const bairros = locais.filter(item => item.tipo !== 'Ponto de referência')
  .flatMap(item => item.raw === 'Primavera' ? ['Jardim Primavera', 'Jardim Village'] : [item.nome])
  .sort((a, b) => a.localeCompare(b, 'pt-BR'));

for (const nome of [...bairros, 'Outro local', 'Prefiro não informar']) {
  $('bairro').append(el('option', '', nome));
}

for (const criterio of criterios) {
  const grupo = el('fieldset');
  const estrelas = el('div', 'stars');
  grupo.append(el('legend', '', criterio), estrelas);
  for (let nota = 1; nota <= 5; nota++) {
    const rotulo = el('label');
    const radio = el('input');
    radio.type = 'radio';
    radio.name = criterio;
    radio.value = String(nota);
    radio.required = true;
    radio.setAttribute('aria-label', nota === 1 ? '1 estrela' : nota + ' estrelas');
    const icone = el('span', '', '☆');
    icone.setAttribute('aria-hidden', 'true');
    rotulo.append(radio, icone);
    estrelas.append(rotulo);
    radio.addEventListener('change', () => pintar(estrelas, nota));
  }
  $('criterios').append(grupo);
}

function pintar(grupo, nota) {
  Array.from(grupo.children).forEach((rotulo, i) => {
    rotulo.classList.toggle('lit', i < nota);
    rotulo.lastElementChild.textContent = i < nota ? '★' : '☆';
  });
}

const {url = '', chavePublicavel = ''} = window.ARARUNA || {};
const servidor = url.trim().replace(/\/+$/, '');
const conectado = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(servidor)
  && chavePublicavel.startsWith('sb_publishable_');
const teste = !conectado && !url && !chavePublicavel &&
  (location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname));
const aviso = $('modo-avaliacao');
if (!conectado && !teste) {
  aviso.hidden = false;
  aviso.textContent = 'As avaliações estão temporariamente indisponíveis. A consulta dos dias de coleta continua funcionando.';
  return;
}

const armazenamento = 'araruna.avaliacoes.teste.v1';
const campos = ['interatividade', 'facilidade', 'visual'];
const formatar = valor => Number(valor).toFixed(1).replace('.', ',');
const data = new Intl.DateTimeFormat('pt-BR', {dateStyle:'medium', timeZone:'America/Sao_Paulo'});
let limite = 6;
let consulta = 0;
let buscando = false;
let ultimoEnvio = '';
let ultimoId = '';
feedback.hidden = false;
$('opinioes').hidden = false;
if (teste) {
  aviso.hidden = false;
  aviso.textContent = 'Prévia local • Só você vê os testes salvos neste navegador.';
  $('titulo-opinioes').textContent = 'Avaliações de teste';
  enviar.textContent = 'Testar avaliação';
  $('permissao').hidden = true;
  feedback.elements.autorizacao.required = false;
}

function lerTestes() {
  return JSON.parse(localStorage.getItem(armazenamento) || '[]');
}

async function api(caminho, registro) {
  const controle = new AbortController();
  const prazo = setTimeout(() => controle.abort(), 15000);
  try {
    const resposta = await fetch(servidor + '/rest/v1/' + caminho, {
      method: registro ? 'POST' : 'GET',
      headers: { apikey: chavePublicavel, ...(registro ? {
        'Content-Type':'application/json', Prefer:'return=minimal'
      } : {}) },
      body: registro ? JSON.stringify(registro) : undefined,
      cache:'no-store', signal:controle.signal
    });
    if (!resposta.ok) {
      const erro = new Error('Resposta ' + resposta.status);
      if (registro && resposta.status < 500) {
        const corpo = await resposta.json().catch(() => ({}));
        erro.motivo = corpo.message;
      }
      throw erro;
    }
    if (!registro) return await resposta.json();
  } finally {
    clearTimeout(prazo);
  }
}

function resumoLocal(itens) {
  const resumo = {total:itens.length};
  for (const campo of campos) {
    resumo[campo] = itens.reduce((s, item) => s + item[campo], 0) / (itens.length || 1);
  }
  return resumo;
}

function painel(resumo) {
  const n = Number(resumo.total);
  $('painel-notas').hidden = !n;
  if (!n) return;
  const media = campos.reduce((s, c) => s + Number(resumo[c]), 0) / 3;
  $('media').textContent = formatar(media) + ' / 5';
  $('total').textContent = n === 1 ? '1 avaliação' : n + ' avaliações';
  $('barras').replaceChildren();
  campos.forEach((campo, i) => {
    const linha = el('div', 'linha-nota');
    const barra = el('progress');
    barra.max = 5;
    barra.value = Number(resumo[campo]);
    barra.setAttribute('aria-label', criterios[i]);
    linha.append(el('span', '', criterios[i]), barra, el('b', '', formatar(resumo[campo])));
    $('barras').append(linha);
  });
}

function cartao(item) {
  // Todo texto enviado por moradores é inserido como texto simples.
  const artigo = el('article', 'opiniao');
  const nome = item.nome || 'Anônimo';
  const topo = el('div', 'autor');
  const avatar = el('span', 'inicial', Array.from(nome)[0].toUpperCase());
  avatar.setAttribute('aria-hidden', 'true');
  const pessoa = el('div');
  pessoa.append(el('h3', '', nome));
  const bairro = item.local === 'Prefiro não informar' ? '' : item.local + ' · ';
  pessoa.append(el('small','',bairro + data.format(new Date(item.criado_em))));
  topo.append(avatar, pessoa);
  const media = campos.reduce((s, c) => s + item[c], 0) / 3;
  const nota = el('div','nota-publica');
  nota.append(el('strong','', '★ ' + formatar(media) + ' / 5'), el('span','', 'Atendeu? ' + item.atendeu));
  artigo.append(topo, nota);
  if (item.mensagem) artigo.append(el('p','comentario',item.mensagem));
  const detalhes = el('details');
  detalhes.append(el('summary','','Ver notas'));
  campos.forEach((campo, i) => detalhes.append(el('div','',criterios[i] + ' · ' + item[campo] + '/5')));
  artigo.append(detalhes);
  return artigo;
}

let assinatura = '';
async function atualizar() {
  const ordem = ++consulta;
  buscando = true;
  const lista = $('lista-avaliacoes');
  const status = $('estado-lista');
  try {
    let itens, resumo;
    if (teste) {
      itens = lerTestes();
      resumo = resumoLocal(itens);
      itens = itens.slice(0, limite);
    } else {
      const [pagina, totais] = await Promise.all([
        api('avaliacoes?select=id,nome,local,interatividade,facilidade,visual,atendeu,mensagem,criado_em&order=criado_em.desc,id.desc&limit=' + limite),
        api('resumo_avaliacoes?select=*')
      ]);
      itens = pagina;
      resumo = totais[0];
    }
    if (ordem !== consulta) return;
    const atual = JSON.stringify([itens, resumo]);
    if (assinatura !== atual) {
      const abertos = new Set(Array.from(lista.children)
        .filter(no => no.querySelector('details').open).map(no => no.dataset.id));
      const cards = itens.map(item => {
        const no = cartao(item);
        no.dataset.id = item.id;
        no.querySelector('details').open = abertos.has(item.id);
        return no;
      });
      painel(resumo);
      lista.replaceChildren(...cards);
      assinatura = atual;
    }
    status.textContent = itens.length ? '' : 'Ainda não há avaliações. A primeira pode ser a sua!';
    $('mais-avaliacoes').hidden = itens.length >= Number(resumo.total) || itens.length < limite;
  } catch {
    if (ordem === consulta) status.textContent = 'Não foi possível atualizar as avaliações. Tente novamente em Atualizar.';
  } finally {
    if (ordem === consulta) buscando = false;
  }
}

// O intervalo local evita repetições acidentais, inclusive após recarregar a página.
const chaveEnvio = 'araruna.ultimoEnvio.' + servidor;
let ultimoSucesso = 0;
function espera() {
  let t = ultimoSucesso;
  try { t = Math.max(t, Number(localStorage.getItem(chaveEnvio)) || 0); } catch {}
  const decorrido = Date.now() - t;
  return decorrido >= 0 ? Math.max(0, Math.ceil((60000 - decorrido) / 1000)) : 0;
}
const mensagens = new Map([
  ['mural_limite', 'Muitas avaliações nesta rede. Aguarde até 10 minutos e tente de novo.'],
  ['mural_repetido', 'Essa avaliação já foi registrada recentemente.'],
  ['mural_link', 'Retire os links do nome ou do comentário e tente de novo.']
]);
function validarAvaliacao(dados, item) {
  if (dados.get('website')) return 'Não foi possível validar o formulário. Recarregue a página.';
  if (/(?:https?:\/\/|www\.|wa\.me\/|t\.me\/)/i.test(item.nome + ' ' + item.mensagem)) {
    return mensagens.get('mural_link');
  }
  const segundos = teste ? 0 : espera();
  return segundos ? 'Aguarde ' + segundos + ' s antes de enviar outra avaliação.' : '';
}

feedback.addEventListener('input', () => { $('retorno').textContent = ''; });
feedback.addEventListener('submit', async evento => {
  evento.preventDefault();
  if (enviar.disabled || !feedback.reportValidity()) return;
  const dados = new FormData(feedback);
  const item = {
    nome: dados.get('nome').trim(), local: dados.get('local'),
    mensagem: dados.get('mensagem').trim(), atendeu: dados.get('atendeu'),
    autorizacao: dados.has('autorizacao')
  };
  campos.forEach((campo, i) => item[campo] = Number(dados.get(criterios[i])));
  const status = $('retorno');
  const problema = validarAvaliacao(dados, item);
  if (problema) {
    status.textContent = problema;
    return;
  }
  const conteudo = JSON.stringify(item);
  const controles = feedback.querySelectorAll('input, textarea, select, button');
  controles.forEach(c => c.disabled = true);
  status.textContent = 'Salvando…';
  try {
    if (conteudo !== ultimoEnvio) {
      ultimoId = crypto.randomUUID();
      ultimoEnvio = conteudo;
    }
    item.id = ultimoId;
    if (teste) {
      const itens = lerTestes().filter(i => i.id !== item.id);
      itens.unshift({...item, criado_em:new Date().toISOString()});
      localStorage.setItem(armazenamento, JSON.stringify(itens));
    } else {
      try {
        await api('avaliacoes', item);
      } catch (erro) {
        if (mensagens.has(erro.motivo)) {
          status.textContent = mensagens.get(erro.motivo);
          return;
        }
        // Uma resposta perdida não deve duplicar a avaliação na tentativa seguinte.
        const existentes = await api('avaliacoes?select=id&id=eq.' + item.id);
        if (!existentes.length) throw erro;
      }
    }
    if (!teste) {
      ultimoSucesso = Date.now();
      try { localStorage.setItem(chaveEnvio, String(ultimoSucesso)); } catch {}
    }
    ultimoEnvio = '';
    feedback.reset();
    feedback.querySelectorAll('.stars').forEach(grupo => pintar(grupo, 0));
    status.textContent = teste ? 'Avaliação de teste salva neste navegador.' : 'Obrigado! Sua avaliação foi publicada.';
    await atualizar();
    $('titulo-opinioes').focus({preventScroll:true});
    status.scrollIntoView({block:'start'});
  } catch {
    status.textContent = teste ? 'Não foi possível salvar. Abra com o Live Server e permita o armazenamento local.'
      : 'Não foi possível confirmar a publicação. Suas respostas foram mantidas. Confira a conexão e tente novamente.';
  } finally {
    controles.forEach(c => c.disabled = false);
  }
});

$('mais-avaliacoes').addEventListener('click', () => { limite += 6; atualizar(); });
$('atualizar').addEventListener('click', atualizar);
atualizar();
if (teste) {
  window.addEventListener('storage', e => { if (e.key === armazenamento) atualizar(); });
} else {
  setInterval(() => {
    const area = $('opinioes').getBoundingClientRect();
    if (!document.hidden && !buscando && area.top < innerHeight && area.bottom > 0
      && !$('lista-avaliacoes').contains(document.activeElement)) atualizar();
  }, 30000);
}
})();

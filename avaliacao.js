// Cole entre as aspas apenas o código público do formulário do Formspree.
const FORM_ID = '';

const feedback = $('feedback');
const enviar = $('enviar');
const online = /^[a-zA-Z0-9_-]+$/.test(FORM_ID);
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

$('aviso').textContent = online
  ? 'As respostas serão enviadas pelo Formspree a Jhonatan Fernandes Santana para avaliar o projeto da UNINTER. Elas não serão exibidas no site. O nome é opcional.'
  : 'O envio online ainda não está ativo. Você pode preparar o texto e copiá-lo para enviar ao autor. Nada é enviado automaticamente.';
$('permissao').hidden = !online;
feedback.elements.autorizacao.required = online;
enviar.disabled = false;
enviar.textContent = online ? 'Enviar avaliação' : 'Preparar avaliação';

feedback.addEventListener('input', () => {
  $('resumo').hidden = true;
  $('resumo').value = '';
  $('retorno').textContent = '';
});

feedback.addEventListener('submit', async event => {
  event.preventDefault();
  if (enviar.disabled) return;
  const dados = new FormData(feedback);
  const status = $('retorno');
  if (!online) {
    $('resumo').value = ['Araruna em Ciclo', 'Nome: ' + (dados.get('nome').trim() || 'Anônimo'),
      'Local: ' + dados.get('local'), ...criterios.map(c => c + ': ' + dados.get(c) + '/5'),
      'Comentário: ' + (dados.get('mensagem').trim() || 'Sem comentário')].join('\n');
    $('resumo').hidden = false;
    $('resumo').select();
    status.textContent = 'Copie o texto abaixo e envie ao autor. A avaliação ainda não foi enviada.';
    return;
  }
  const controle = new AbortController();
  const prazo = setTimeout(() => controle.abort(), 20000);
  enviar.disabled = true;
  status.textContent = 'Enviando…';
  feedback.querySelectorAll('input, textarea, select').forEach(c => c.disabled = true);
  try {
    const resposta = await fetch('https://formspree.io/f/' + FORM_ID, {
      method: 'POST', body: dados, headers: { Accept: 'application/json' }, signal: controle.signal
    });
    if (!resposta.ok) throw new Error('Falha no envio');
    feedback.reset();
    feedback.querySelectorAll('.stars').forEach(grupo => pintar(grupo, 0));
    status.textContent = 'Obrigado! Sua avaliação foi enviada.';
  } catch {
    status.textContent = 'Não foi possível confirmar o envio. Confira a conexão e tente novamente.';
  } finally {
    clearTimeout(prazo);
    feedback.querySelectorAll('input, textarea, select').forEach(c => c.disabled = false);
    enviar.disabled = false;
  }
});

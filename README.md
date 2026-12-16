# Araruna em Ciclo

Criei este site para facilitar uma consulta que faz falta aqui em Araruna, no Paraná. Quem quer saber em que dia o caminhão da coleta seletiva passa pode procurar o nome do bairro, do distrito ou de um ponto de referência. Também dá para escolher um dia da semana e ver todos os locais atendidos.

O projeto faz parte da minha Atividade Extensionista de Análise e Desenvolvimento de Sistemas na UNINTER.

## De onde vêm os dados

Na primeira etapa do trabalho, recebi da Prefeitura de Araruna uma tabela com os roteiros de dois caminhões. Ela informa os dias da semana, sem horários nem alterações de feriados. A indicação de “hoje” segue essa tabela e não informa se o caminhão já passou.

Incluí o Jardim Village junto ao Jardim Primavera para facilitar a busca. A tabela que recebi cita apenas o Primavera. Ainda preciso confirmar com a Prefeitura se os dois bairros seguem o mesmo roteiro.

## Como rodar

Abra o arquivo `index.html` no navegador. O site usa HTML, CSS e JavaScript puro. Para atualizar os dias, edite as listas no início de `script.js`, separadas por caminhão e dia da semana.

A consulta funciona offline. O envio das avaliações depende da configuração do Formspree em `avaliacao.js`. Sem essa configuração, o visitante pode copiar a avaliação e enviá-la por mensagem.

Este é um projeto acadêmico independente de Jhonatan Fernandes Santana.

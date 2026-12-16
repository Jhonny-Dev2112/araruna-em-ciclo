# Araruna em Ciclo

Quando a coleta seletiva passa na minha rua? Este site reúne em uma consulta por local os dois roteiros semanais de Araruna, Paraná. O morador pode digitar parte do nome de um bairro, distrito ou ponto de referência, filtrar por dia e comparar os resultados em cartões ou tabela.

## Projeto de extensão

**Título acadêmico**  
Desenvolvimento de um site informativo para auxiliar os moradores de Araruna na consulta dos dias de coleta de lixo nos bairros do município.

**Autor**  
Jhonatan Fernandes Santana · CST em Análise e Desenvolvimento de Sistemas · Centro Universitário Internacional UNINTER

A Atividade Extensionista I, de levantamento, identificou a dificuldade de acesso dos moradores à programação da coleta. Na Atividade Extensionista II, Tecnologia Aplicada à Inclusão Digital – Projeto, o objetivo é transformar os dados reunidos em uma ferramenta simples para pessoas de diferentes idades e níveis de familiaridade com tecnologia.

A proposta busca ajudar os moradores a evitar que sacos fiquem expostos por vários dias e incentivar a separação de recicláveis. Está alinhada aos ODS 11 (Cidades e comunidades sustentáveis) e 13 (Ação contra a mudança global do clima). A avaliação com moradores ainda faz parte das próximas etapas.

## Dados e limites

A Prefeitura de Araruna forneceu a **Relação Coleta Seletiva do Município**, reproduzida na página 5 do trabalho final da etapa I. A página 4 complementa os nomes. A consulta abrange 27 registros em dois roteiros. O projeto é acadêmico e independente. O brasão identifica a cidade e o caminhão é ilustrativo.

- O calendário cobre a coleta seletiva de segunda a sábado. Não há indicação de coleta aos domingos, horários, vigência ou alterações em feriados.
- A previsão usa o dia da semana em Araruna, no fuso America/Sao_Paulo. “Hoje” indica que o local está na lista do dia. O caminhão pode já ter passado.
- Antes da divulgação, reconfirme a vigência com a Prefeitura, a grafia de “Foça Transbordo” e se “Rorato” e “Associação Rorato” são pontos distintos. Eles aparecem separados na tabela original.

## Como executar e editar

Abra a pasta completa no VS Code e abra index.html no navegador. O site funciona sem instalação, servidor ou conexão externa. Salve as mudanças e recarregue a página.

| Arquivo | O que editar |
| --- | --- |
| index.html | Textos, navegação, formulário e cenário em SVG |
| style.css | Cores, tipografia, recorte do caminhão e layout responsivo |
| script.js | Listas de locais, filtros, tabela e previsão semanal |
| assets/ | Brasão e caminhão em WebP |

Para atualizar um dia, edite a linha correspondente em `roteiros` no início de script.js. Cada bloco representa um caminhão. Use `nomes` para cadastrar o nome completo e a categoria. Registre a fonte e a data da confirmação ao atualizar os dados.

## Teste rápido

1. Busque “sao geraldo” sem acentos. O resultado esperado é São Geraldo, terça-feira, roteiro 1.
2. Selecione segunda-feira. A busca deve ficar sem resultados. Use “Limpar filtros”.
3. Consulte “Centro”. Confira segunda, quarta, quinta, sexta e sábado.
4. Limpe a busca e abra a tabela. Confira os 27 registros. No celular, deslize a tabela para ver os últimos dias.
5. Navegue com Tab e Enter e repita a consulta em uma tela pequena.

## Validação com moradores

Peça a um morador que descubra o dia de coleta de sua região sem ajuda. Pergunte qual dia encontrou e onde teve dificuldade. Compare a resposta com a tabela e registre data, dispositivo, dificuldade e melhoria realizada. Guarde evidências pessoais fora do repositório público e confirme com a tutoria o formato aceito para a entrega.

## Publicação no GitHub Pages

Mantenha index.html na raiz junto com style.css, script.js e a pasta assets. Envie os arquivos para a branch main. Em **Settings → Pages**, escolha **Deploy from a branch**, selecione **main** e **/ (root)** e salve. Verifique o endereço informado pelo GitHub e repita o teste rápido no celular.

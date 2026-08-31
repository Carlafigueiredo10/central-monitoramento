# Central de Monitoramento: integrando APIs para automatizar processos e gerar insights

**Parte Teórica — Análise e Discussão**
Projeto acadêmico · UniFECAF · Disciplina: Integração de APIs
Aluna: Carla Cristine Goncalves Soares Figueiredo — RA 226005

---

## 1. Contextualização do problema

A **Horizonte Log** é uma empresa de médio porte que atua em logística e
importação. Sua operação depende, todos os dias, de duas variáveis externas que a
empresa não controla:

- **As condições climáticas na região metropolitana de São Paulo**, onde está
  concentrada a frota. Um dia de chuva forte muda o tempo de rota, aumenta o risco
  de acidentes e provoca atrasos que precisam ser comunicados aos clientes com
  antecedência.
- **A cotação do dólar e do euro**, que define o custo de cada lote importado. Uma
  variação de poucos centavos, multiplicada pelo volume de compras, altera a
  margem de operações que já estão em negociação.

O problema não é a falta de informação — ambas estão disponíveis publicamente e de
graça. O problema é que elas estão **dispersas**: o clima em um site de
meteorologia, o câmbio em outro portal financeiro, e nenhum dos dois conversa com
a operação. Na prática, isso produz três efeitos:

1. **Custo de atenção.** Alguém precisa abrir várias abas, todos os dias, para
   montar manualmente um quadro que deveria ser imediato.
2. **Ausência de memória.** Como nada é registrado, a empresa não consegue
   responder perguntas simples do tipo "quantos dias de risco de chuva tivemos no
   mês passado?" ou "qual era o dólar quando fechamos aquele pedido?".
3. **Reação em vez de antecipação.** Sem um limite definido e vigiado, o problema
   só é percebido quando já virou atraso ou prejuízo. A informação existia, mas
   ninguém foi avisado.

Esse é exatamente o cenário descrito no desafio: dados que existem, mas que ficam
espalhados em sistemas que não se comunicam, obrigando pessoas a fazer o trabalho
de integração que uma aplicação poderia fazer.

## 2. Descrição da solução proposta

A solução é a **Central de Monitoramento**, uma aplicação web de página única que
consolida as duas informações em uma tela e transforma o acompanhamento passivo em
vigilância automática.

A aplicação faz quatro coisas:

- **Consolida.** Consulta duas APIs públicas em paralelo e apresenta clima e
  câmbio lado a lado, com a mesma leitura, no mesmo instante.
- **Trata.** Normaliza os dados recebidos — que chegam em formatos diferentes e
  nem sempre prontos para uso — em um formato único e legível.
- **Registra.** Grava cada leitura em um banco de dados gerenciado, construindo um
  histórico consultável.
- **Alerta.** Aplica regras de negócio sobre os dados integrados e gera alertas
  automáticos quando os limites da operação são ultrapassados.

O ganho para o negócio não está em nenhuma das APIs isoladamente, e sim na
**integração**: é a combinação entre "vai chover 80% hoje" e "o dólar passou de R$
5,50", registrada e datada, que permite decidir se a rota sai mais cedo ou se a
compra espera mais um dia.

A cidade monitorada é fixa (São Paulo), e as duas moedas acompanhadas são o dólar
e o euro. É uma decisão deliberada de escopo: a proposta é demonstrar a integração
funcionando de ponta a ponta, com clareza, e não construir um produto
configurável.

### Arquitetura

A aplicação foi construída em **Next.js 15 (App Router) com TypeScript e Tailwind
CSS**, publicada na **Vercel**, com persistência no **Supabase**.

A decisão arquitetural central é que **toda a integração acontece no servidor**. O
navegador conversa apenas com as rotas internas da própria aplicação
(`/api/painel`, `/api/leituras`, `/api/alertas`); são essas rotas que chamam as
APIs externas e o banco de dados. Isso tem três consequências diretas:

- nenhuma credencial trafega para o navegador ou fica no código do cliente;
- o tratamento dos dados acontece em um único lugar, e não espalhado pela
  interface;
- as regras de negócio não podem ser burladas por quem manipula a requisição.

## 3. APIs utilizadas e justificativa da escolha

### Open-Meteo — dados meteorológicos

`GET https://api.open-meteo.com/v1/forecast`

Fornece temperatura atual, código de condição do tempo e probabilidade máxima de
precipitação para o dia, nas coordenadas de São Paulo.

**Justificativa:** é uma API pública de uso aberto, que não exige cadastro nem
chave, com documentação clara, resposta em JSON enxuto e suporte a fuso horário
por parâmetro (`timezone=America/Sao_Paulo`) — o que evita erros de conversão de
data. Para um projeto que precisa ser reproduzível por qualquer pessoa que clone o
repositório, a ausência de credencial é uma vantagem concreta.

### AwesomeAPI — cotações de moedas

`GET https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL`

Fornece a cotação corrente do dólar e do euro em reais.

**Justificativa:** é uma API brasileira, mantida e atualizada ao longo do pregão,
que entrega **as duas moedas em uma única requisição** — o que reduz a superfície
de falha e o tempo de resposta. Além disso, seu formato de retorno é
propositalmente útil para o trabalho: os valores vêm como texto, o que obriga a um
tratamento explícito de conversão antes do uso.

### Supabase — persistência

Acesso via biblioteca oficial `@supabase/supabase-js`.

**Justificativa:** é a camada que dá memória à aplicação. Foi escolhido por reunir
três características necessárias ao projeto: banco relacional maduro (Postgres),
API REST autenticada pronta para uso, e um **editor visual de tabelas** que
permite consultar e manipular os registros pelo navegador. É também a única das
três integrações que exige autenticação, e por isso é ela que sustenta a
discussão de segurança deste trabalho.

## 4. Fluxo de integração entre os sistemas

```mermaid
flowchart TD
    U["Usuário no painel"] --> P["Painel Next.js<br/>página única"]
    P --> R["API Routes<br/>execução no servidor"]
    R --> OM["Open-Meteo<br/>clima em São Paulo"]
    R --> AW["AwesomeAPI<br/>USD e EUR"]
    OM --> T["Tratamento dos dados"]
    AW --> T
    T --> A["Regras de alerta"]
    A --> S[("Supabase<br/>hl_leituras · hl_alertas")]
    S --> P
    C["Cron diário da Vercel"] --> R
```

O percurso completo de uma leitura:

1. A pessoa abre o painel. O navegador chama `GET /api/painel`.
2. O servidor dispara as duas chamadas externas **em paralelo**, com
   `Promise.all`. Se uma delas falhar, a rota devolve uma mensagem tratada em vez
   de quebrar a página.
3. Os dados são normalizados e devolvidos ao painel, que os exibe.
4. Ao acionar *Salvar leitura*, o navegador chama `POST /api/leituras`. O servidor
   **refaz a busca nas duas APIs** — não aceita os valores vindos do cliente —,
   aplica as regras de alerta, grava a leitura e os alertas no Supabase e devolve
   o resultado.
5. O painel atualiza o histórico e a lista de alertas recentes.
6. Independentemente de qualquer pessoa, o **cron diário da Vercel** executa o
   mesmo procedimento uma vez por dia, alimentando o histórico sozinho.

### Tratamento e manipulação dos dados

O tratamento é a etapa que transforma três respostas heterogêneas em um registro
coerente:

| Dado de origem | Como chega | Como é tratado |
| --- | --- | --- |
| `USDBRL.bid` e `EURBRL.bid` | Texto, com quatro casas (`"5.1932"`) | `parseFloat` e arredondamento para 2 casas decimais |
| `current.weather_code` | Código numérico WMO (`0`, `61`, `95`…) | Traduzido para descrição em português ("Céu limpo", "Chuva", "Tempestade") |
| `daily.precipitation_probability_max[0]` | Número percentual, que pode vir nulo | Convertido para inteiro e limitado à faixa de 0 a 100; ausência é tratada como 0% |
| `current.temperature_2m` | Número com casas variáveis | Arredondado para uma casa decimal |

A tradução do código WMO é o exemplo mais claro do valor da integração: `61` não
significa nada para quem opera a frota; "Chuva" significa.

## 5. Estratégia de autenticação e segurança

A estratégia parte de um princípio: **o segredo nunca sai do servidor**.

**Autenticação.** A comunicação com o Supabase é autenticada com a `service_role
key`, enviada como **Bearer token** em toda requisição feita pela biblioteca
oficial. Essa chave vive apenas em variável de ambiente do servidor
(`SUPABASE_SERVICE_ROLE_KEY`), deliberadamente sem o prefixo `NEXT_PUBLIC_`, que
no Next.js é o que autoriza uma variável a ser embutida no pacote enviado ao
navegador. Como as rotas de API executam somente no servidor, a chave nunca é
incluída no código do cliente.

**Defesa em profundidade.** A proteção não depende de uma única barreira:

- **Row Level Security ativado nas duas tabelas, sem policies públicas.** É a
  segunda linha de defesa: mesmo que a URL do projeto e a chave anônima fossem
  descobertas, nenhuma linha seria legível ou gravável. O único caminho de acesso
  é o do servidor.
- **Rejeição de dados do cliente.** O endpoint de gravação ignora o corpo da
  requisição e refaz a coleta no servidor. Assim, ninguém pode injetar uma cotação
  falsa no histórico manipulando a chamada — a integridade do dado é garantida
  pela origem, não pela confiança.
- **Proteção do agendamento.** A rota do cron exige o segredo `CRON_SECRET`,
  conferido antes de qualquer execução; sem ele, a resposta é 401. Isso impede que
  terceiros disparem gravações à vontade.
- **Erros que não vazam.** Toda chamada externa e toda operação de banco têm
  tratamento de erro, e as rotas devolvem apenas mensagens escritas para o usuário
  final. Stack traces e detalhes de infraestrutura ficam no log do servidor, onde
  são úteis para diagnóstico sem servirem de mapa para quem tenta atacar.
- **Segredos fora do versionamento.** O arquivo `.env.local` está no `.gitignore`;
  o repositório carrega apenas um `.env.example` com os nomes das variáveis e os
  valores vazios.

## 6. Forma de armazenamento e manipulação dos dados

O armazenamento usa o **Supabase**, plataforma gerenciada sobre Postgres. Atende
ao requisito de banco no-code do enunciado ("Airtable ou similar") porque oferece
um **editor visual de tabelas** no qual os registros são consultados, filtrados,
editados e exportados pelo navegador, sem código — que é a característica
funcional que o enunciado busca. A diferença em relação a uma planilha é que, por
baixo da interface, existe um banco relacional com tipos, restrições e índices.

**Modelo de dados.** Duas tabelas, propositalmente simples:

- **`hl_leituras`** — `id`, `created_at`, `temperatura`, `condicao`, `chuva_prob`,
  `usd`, `eur`. Uma linha por coleta.
- **`hl_alertas`** — `id`, `created_at`, `tipo`, `mensagem`. Uma linha por alerta
  disparado, com o `tipo` restrito pelo banco a `Cambio` ou `Clima`.

As restrições são aplicadas **no banco**, e não apenas no código: colunas `not
null`, tipos numéricos com precisão definida (`numeric(6,2)` para as cotações) e
uma constraint `check` no tipo do alerta. Isso significa que um dado malformado é
recusado pelo Postgres mesmo que uma futura alteração no código deixe passar.

**Manipulação.** A escrita acontece por um único caminho — a função de servidor
que coleta, trata, avalia as regras e grava —, usada tanto pelo botão do painel
quanto pelo cron. Ter um caminho único é o que garante que a regra de negócio seja
sempre a mesma, independentemente de quem disparou a coleta. A leitura acontece
por consultas ordenadas por data decrescente, com limite (10 leituras, 5 alertas),
apoiadas em índices criados para esse padrão de acesso.

## 7. LGPD, ética e governança das integrações

### LGPD

A aplicação **não trata dados pessoais**, e isso é uma decisão de projeto, não uma
casualidade. Ela não possui login, cadastro, formulário ou qualquer mecanismo de
identificação de quem a utiliza; não registra endereço IP, e não armazena
cookies de rastreamento. O que é gravado no banco são exclusivamente **dados
públicos de clima e câmbio** — temperatura, condição do tempo, probabilidade de
chuva e cotações de moeda —, que não se referem a pessoa natural identificada ou
identificável e, portanto, estão fora do conceito de dado pessoal do art. 5º, I,
da Lei nº 13.709/2018.

A consequência prática é que não há base legal a invocar, titular a atender,
tempo de retenção a definir ou incidente de vazamento de dado pessoal possível.
Vale registrar que essa ausência é o resultado da aplicação do princípio da
**necessidade** (art. 6º, III): a Central resolve o problema da Horizonte Log sem
precisar de um único dado pessoal, e por isso não coleta nenhum. Minimização não
é o que se faz depois de coletar; é o que se decide antes.

Se o escopo evoluísse — por exemplo, para notificar a equipe por e-mail quando um
alerta dispara —, o cenário mudaria: passaria a haver tratamento de dado pessoal,
com necessidade de base legal, finalidade declarada, prazo de retenção e canal de
atendimento ao titular. O desenho atual mantém essa fronteira explícita.

### Ética no uso de APIs de terceiros

Integrar sistemas de outras organizações cria obrigações que não estão no código:

- **Uso proporcional.** A aplicação consulta as APIs sob demanda e uma vez por dia
  pelo cron. Não há laço de repetição nem coleta massiva que possa onerar serviços
  públicos e gratuitos mantidos por terceiros.
- **Atribuição da fonte.** As fontes são identificadas na documentação e no
  próprio painel. Apresentar dado de terceiro como se fosse próprio é apropriação
  indevida, ainda que o dado seja público.
- **Honestidade sobre a natureza do dado.** As cotações exibidas são indicativas,
  de fonte de mercado, e não substituem a cotação de fechamento de uma operação
  bancária real. A previsão de chuva é probabilística, não uma certeza. Uma
  interface que apresentasse esses números como definitivos induziria a decisões
  mal calibradas.

### Governança das integrações

Governança, aqui, é o conjunto de decisões que mantêm a integração confiável ao
longo do tempo:

- **Dependência externa é risco assumido.** A Central depende de dois serviços que
  a empresa não controla e que podem sair do ar, mudar formato de resposta ou
  passar a exigir chave. A aplicação trata cada falha isoladamente e informa o
  usuário em vez de exibir dado desatualizado como se fosse atual — o pior
  resultado possível seria uma tela que parece funcionar mostrando número velho.
- **Rastreabilidade.** Cada leitura e cada alerta ficam gravados com data e hora
  de criação. É isso que permite auditar, depois, por que uma decisão foi tomada:
  o histórico mostra qual era a informação disponível naquele momento.
- **Parâmetros explícitos e revisáveis.** O limite do dólar é uma variável de
  ambiente (`ALERTA_USD`), e não um número escondido no código. A regra de negócio
  fica visível e ajustável por quem responde pela operação, sem precisar de um novo
  deploy do código-fonte.
- **Separação de responsabilidades.** A coleta, o tratamento, a regra de alerta e
  a persistência estão em módulos distintos. Quando uma API mudar de formato — e
  APIs mudam —, a alteração fica contida no módulo de integração, sem contaminar as
  regras de negócio.
- **Gestão do ciclo de vida do segredo.** A chave de serviço está concentrada em um
  único ponto de configuração, o que torna a rotação de credencial uma operação
  simples e sem efeito colateral no código.

## 8. Conclusão

O projeto demonstra, em escala pequena e verificável, o que o desafio propõe: duas
APIs públicas que não se conhecem, consultadas em paralelo por uma camada de
servidor, tiveram seus dados normalizados, cruzados por regras de negócio,
gravados com rastreabilidade e transformados em alerta acionável.

O valor não está em nenhuma das fontes isoladamente — ambas eram gratuitas e já
estavam disponíveis. Está na integração: no fato de que agora existe **um lugar**
que reúne as duas informações, **uma memória** do que aconteceu e **um aviso** que
chega antes do prejuízo. É a diferença entre ter acesso a dados e ter informação
útil para decidir.

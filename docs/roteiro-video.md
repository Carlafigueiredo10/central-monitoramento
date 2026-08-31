# Roteiro do Vídeo Pitch — até 4 minutos

Projeto: Central de Monitoramento — Clima & Câmbio
Aluna: Carla Cristine Goncalves Soares Figueiredo — RA 226005

**Formato:** gravação de tela com narração. Publicar no YouTube como *não
listado* e conferir o link antes de enviar.

**Preparar antes de gravar:**

- Aplicação aberta em produção (Vercel), já com algumas leituras no histórico.
- Uma aba com o Table Editor do Supabase mostrando `hl_leituras` e `hl_alertas`.
- Uma aba com o diagrama de fluxo do README aberto.
- Se quiser demonstrar o alerta de câmbio ao vivo, defina `ALERTA_USD` com um
  valor abaixo da cotação do dia antes de gravar.

---

## Bloco 1 — O problema (0:00 – 0:35)

> "A Horizonte Log é uma empresa de logística e importação. O dia dela depende de
> duas informações que ela não controla: o clima em São Paulo, que define o risco
> das entregas, e a cotação do dólar e do euro, que define o custo das
> importações.
>
> As duas existem, são públicas e são gratuitas. O problema é que estão em
> lugares diferentes. Alguém precisa abrir várias abas todo dia para montar um
> quadro que deveria ser imediato — e, como nada fica registrado, a empresa não
> consegue nem responder qual era o dólar quando fechou um pedido."

*Tela: painel da aplicação, ainda parado.*

## Bloco 2 — A solução e a arquitetura (0:35 – 1:20)

> "A Central de Monitoramento resolve isso em uma tela: consolida as duas
> informações, trata os dados, guarda cada leitura em um banco e gera alertas
> automáticos quando os limites da operação são ultrapassados.
>
> A arquitetura tem uma decisão central: toda a integração acontece no servidor.
> O navegador conversa só com as rotas internas da aplicação; são elas que chamam
> as APIs externas e o banco. Isso garante que nenhuma credencial chegue ao
> cliente e que as regras de negócio não possam ser burladas."

*Tela: diagrama de fluxo do README.*

## Bloco 3 — As APIs e o fluxo de integração (1:20 – 2:10)

> "São três integrações. A Open-Meteo traz temperatura, condição do tempo e
> probabilidade de chuva em São Paulo — pública, sem chave. A AwesomeAPI traz
> dólar e euro em uma única requisição. E o Supabase é a camada de persistência,
> acessada pela biblioteca oficial.
>
> As duas primeiras são chamadas em paralelo, com Promise.all. E aí vem a parte
> mais interessante, que é o tratamento: a AwesomeAPI devolve a cotação como
> texto, então converto e arredondo para duas casas. E a Open-Meteo devolve a
> condição do tempo como um código numérico — o código 61 não significa nada para
> quem opera a frota, então eu traduzo para 'Chuva'."

*Tela: código de `src/lib/integracoes.ts`, destacando `parseFloat` e
`descreverTempo`.*

## Bloco 4 — Demonstração (2:10 – 3:05)

> "Vamos ver funcionando. Ao abrir, o painel já busca clima e câmbio.
>
> Quando eu clico em Salvar leitura, o servidor **refaz** a busca nas duas APIs —
> ele não aceita nada que venha do navegador — aplica as regras de alerta e grava
> tudo. Aqui está a automação: a chance de chuva passou de 70%, então o alerta de
> Clima disparou na hora.
>
> A leitura já aparece no histórico. E, no Supabase, aqui está o mesmo registro na
> tabela, com data e hora — que é o que permite auditar depois qual informação
> estava disponível no momento de uma decisão."

*Tela: painel → clique no botão → banner de alerta → histórico → Table Editor do
Supabase.*

## Bloco 5 — Segurança e desafios (3:05 – 3:40)

> "Sobre segurança: a autenticação com o Supabase usa a service role key como
> Bearer token, e ela fica só no servidor, nunca com prefixo NEXT_PUBLIC. Como
> segunda camada, as duas tabelas têm Row Level Security ativado sem policies
> públicas — mesmo que a URL vazasse, nenhuma linha seria legível.
>
> O maior desafio foi a confiabilidade da integração. Local funcionava, mas no
> primeiro deploy a API de câmbio respondeu 429, cota excedida: o plano gratuito
> dela limita por IP, e em produção o IP de saída é compartilhado — a cota já
> chegava esgotada por outras pessoas. Foi um problema que só apareceu em
> produção, e o log foi o que permitiu descobrir a causa. A solução foi manter
> uma fonte de contingência: se a principal falha, a aplicação usa a segunda em
> vez de mostrar erro."

*Tela: `src/lib/supabase.ts` e o `schema.sql` com o `enable row level security`.*

## Bloco 6 — Benefício para o negócio (3:40 – 4:00)

> "O ganho para a Horizonte Log não está em nenhuma das APIs isoladamente — elas
> já eram gratuitas e já estavam disponíveis. Está na integração: agora existe um
> lugar que reúne as duas informações, uma memória do que aconteceu e um aviso que
> chega antes do prejuízo.
>
> É a diferença entre ter acesso a dados e ter informação útil para decidir."

*Tela: painel completo.*

---

## Checklist do enunciado

| Item exigido | Bloco |
| --- | --- |
| O problema escolhido | 1 |
| A arquitetura da solução | 2 |
| APIs utilizadas | 3 |
| Fluxo de integração entre os sistemas | 2 e 3 |
| Demonstração da aplicação funcionando | 4 |
| Principais desafios encontrados | 5 |
| Benefícios da solução para o negócio | 6 |

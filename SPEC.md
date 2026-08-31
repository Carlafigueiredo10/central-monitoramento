# SPEC — Central de Monitoramento: Clima & Câmbio

Projeto acadêmico — UniFECAF · Disciplina: Integração de APIs
Aluna: Carla Cristine Goncalves Soares Figueiredo — RA 226005

Especificação da aplicação. Todo texto visível ao usuário — interface, mensagens
e documentação — está em **português do Brasil**.

---

## 1. Resumo do projeto

A empresa **Horizonte Log** (logística e importação) acompanha duas informações
críticas que vivem em sistemas separados: o **clima em São Paulo**, que impacta as
entregas, e a **cotação do dólar e do euro**, que impacta os custos de importação.

A solução é uma **Central de Monitoramento**: um painel web de página única que
consome duas APIs públicas, trata os dados, salva leituras em um banco gerenciado
(Supabase) e gera **alertas automáticos** quando as condições ultrapassam os
limites definidos.

## 2. Stack

- **Next.js 15 (App Router) + TypeScript + Tailwind CSS**
- Deploy: **Vercel**
- Banco de dados: **Supabase** (Postgres gerenciado com editor visual de tabelas)
- Única dependência de aplicação: `@supabase/supabase-js`.

## 3. APIs externas

### 3.1 Open-Meteo (clima — sem chave)

```
GET https://api.open-meteo.com/v1/forecast?latitude=-23.55&longitude=-46.63&current=temperature_2m,weather_code&daily=precipitation_probability_max&timezone=America/Sao_Paulo&forecast_days=1
```

Campos usados: `current.temperature_2m` (número), `current.weather_code` (código
WMO), `daily.precipitation_probability_max[0]` (% de chance de chuva hoje).

**Tratamento aplicado:** o `weather_code` é mapeado para texto em português:

| Código WMO | Descrição |
| --- | --- |
| 0 | Céu limpo |
| 1–3 | Parcialmente nublado |
| 45, 48 | Nevoeiro |
| 51–67 | Chuva |
| 71–77, 85–86 | Neve |
| 80–82 | Pancadas de chuva |
| 95–99 | Tempestade |
| demais | Indefinido |

A temperatura é arredondada para uma casa decimal. A probabilidade de chuva é
convertida para inteiro e limitada à faixa de 0 a 100; quando a API devolve valor
nulo, o campo é tratado como 0%.

A cidade é fixa (São Paulo) — decisão proposital para manter o escopo simples.

### 3.2 AwesomeAPI (câmbio — sem chave)

```
GET https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL
```

Campos usados: `USDBRL.bid` e `EURBRL.bid`. Eles **vêm como string** e são
convertidos com `parseFloat` e arredondados para 2 casas decimais.

### 3.3 Supabase (persistência — com autenticação)

- Acesso via `@supabase/supabase-js`, **somente no servidor**, usando
  `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`.
- Toda requisição da biblioteca ao Supabase vai autenticada com a chave (Bearer).
  A chave nunca aparece no cliente.

## 4. Banco de dados — Supabase

A estrutura está em [`supabase/schema.sql`](supabase/schema.sql), executada uma
única vez no SQL Editor do Supabase:

- **`hl_leituras`** — `id`, `created_at`, `temperatura numeric(4,1)`,
  `condicao text`, `chuva_prob int`, `usd numeric(6,2)`, `eur numeric(6,2)`.
- **`hl_alertas`** — `id`, `created_at`, `tipo text` (restrito por `check` a
  `Cambio` ou `Clima`), `mensagem text`.

Ambas com **RLS ativado e sem policies públicas**: o acesso é exclusivo do
servidor, pela service role. Há índices por `created_at desc` para as consultas do
painel.

**Setup no Supabase (uma vez):** criar o projeto → SQL Editor → colar
`schema.sql` → executar → em *Settings › API*, copiar a Project URL e a
`service_role` key para o `.env.local`.

## 5. Rotas internas (API Routes do Next — todas server-side)

Todas as chamadas externas passam pelo servidor; o cliente nunca vê chaves. Todas
as rotas são marcadas com `dynamic = "force-dynamic"` e os fetches externos usam
`cache: "no-store"`, para que o painel sempre reflita o dado atual.

1. **`GET /api/painel`** — busca Open-Meteo e AwesomeAPI em paralelo
   (`Promise.all`), trata os dados e retorna:
   ```json
   { "clima": { "temperatura": 22.5, "condicao": "Parcialmente nublado", "chuvaProb": 40 },
     "cambio": { "usd": 5.43, "eur": 5.89 } }
   ```
2. **`POST /api/leituras`** — ignora o corpo da requisição e refaz a busca das duas
   APIs no servidor, aplica as **regras de alerta** (seção 6), insere em
   `hl_leituras`, insere em `hl_alertas` os alertas disparados e retorna
   `{ leitura, alertas }`.
3. **`GET /api/leituras`** — últimas 10 leituras (`order by created_at desc limit 10`).
4. **`GET /api/alertas`** — últimos 5 alertas.
5. **`GET /api/cron`** — coleta diária automática, protegida por `CRON_SECRET`.

Todas as rotas têm `try/catch` e devolvem mensagens de erro amigáveis em
português. Detalhes internos ficam no log do servidor e nunca chegam ao navegador.

## 6. Automação

Ao registrar uma leitura, o servidor aplica automaticamente estas regras sobre os
dados integrados:

- Se `usd >= ALERTA_USD` (variável de ambiente, padrão **5.50**) → alerta
  `Cambio`: `"Dólar acima do limite definido: R$ X,XX"` (formatação brasileira,
  com vírgula decimal).
- Se `chuva_prob >= 70` → alerta `Clima`:
  `"Alta probabilidade de chuva hoje (X%) — risco para as entregas"`

Os alertas criados aparecem no painel imediatamente após o salvamento.

A automação roda por dois caminhos, com o mesmo código:

1. **Sob demanda**, pelo botão *Salvar leitura* do painel.
2. **Diariamente**, por um **cron da Vercel** definido em
   [`vercel.json`](vercel.json), que chama `GET /api/cron` às 11h UTC (8h em
   Brasília), autenticado pelo `CRON_SECRET` como Bearer token.

## 7. Interface (página única `/`)

Tema claro (fundo creme, acentos em **indigo**), cards limpos, responsivo. Sem
dark mode, sem login, sem outras páginas. Seções, nesta ordem:

1. **Cabeçalho** — "Central de Monitoramento — Horizonte Log" + subtítulo curto.
2. **Clima agora** — temperatura, condição, chance de chuva (de `/api/painel`).
3. **Câmbio agora** — USD e EUR em R$.
4. **Botão "Salvar leitura"** — chama `POST /api/leituras`; mostra confirmação e,
   quando há alertas, exibe banner destacado (âmbar para Clima, vermelho para
   Câmbio) com as mensagens.
5. **Alertas recentes** — lista de `/api/alertas`.
6. **Histórico** — tabela com as últimas 10 leituras de `/api/leituras`, com data
   formatada por `toLocaleString('pt-BR')`.
7. **Rodapé** — "Projeto acadêmico · UniFECAF · Carla Figueiredo".

Cada seção tem estado de carregamento ("Carregando...") e de erro ("Não foi
possível carregar os dados agora. Tente novamente.").

## 8. Segurança e boas práticas

- `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` apenas em variáveis de ambiente do
  servidor, nunca com prefixo `NEXT_PUBLIC_`.
- RLS ativado nas duas tabelas, sem policies públicas — acesso apenas via servidor.
- `POST /api/leituras` não confia em dados do cliente: refaz a coleta no servidor.
- `GET /api/cron` exige `CRON_SECRET`; sem ele, responde 401.
- `.env.local` no `.gitignore`; o repositório traz um `.env.example` com as chaves
  vazias.
- Nenhum dado pessoal é coletado ou armazenado — apenas dados públicos de clima e
  câmbio.
- Tratamento de erro em todas as chamadas externas e operações de banco.

## 9. Documentação

- [`README.md`](README.md) — descrição da solução, APIs utilizadas, armazenamento,
  fluxo de integração (diagrama Mermaid), automação, autenticação e segurança,
  prints e instruções de execução.
- [`docs/parte-teorica.md`](docs/parte-teorica.md) — análise e discussão:
  contextualização, solução, APIs e justificativas, fluxo, autenticação e
  segurança, armazenamento e manipulação dos dados, LGPD, ética e governança.
- [`docs/roteiro-video.md`](docs/roteiro-video.md) — roteiro do vídeo pitch de até
  4 minutos.
- Prints em `docs/`: `print-painel.png`, `print-alerta.png`, `print-supabase.png`.

## 10. Variáveis de ambiente

```
SUPABASE_URL=                # Project URL do Supabase (obrigatório)
SUPABASE_SERVICE_ROLE_KEY=   # service_role key (obrigatório, só no servidor)
ALERTA_USD=5.50              # opcional, limite do alerta de dólar
CRON_SECRET=                 # obrigatório em produção, protege o cron diário
```

## 11. Critérios de aceite

- [x] Integração com no mínimo duas APIs distintas (Open-Meteo + AwesomeAPI, além
      da API do Supabase)
- [x] Autenticação (chave Bearer do Supabase, server-side)
- [x] Manipulação e tratamento dos dados (parse de strings, arredondamento,
      mapeamento weather_code → texto)
- [x] Persistência em banco no-code/gerenciado (Supabase, justificado no README)
- [x] Interface de consulta (painel + histórico + alertas)
- [x] Automação com os dados integrados (regras de alerta sob demanda e por cron
      diário)
- [x] README.md completo em português
- [x] Projeto roda com `npm run dev` e está pronto para deploy na Vercel

## 12. Fora do escopo

Login ou cadastro de usuário, outras páginas, dark mode, i18n, bibliotecas de UI
ou de estado, seleção de cidade, gráficos, qualquer banco além do Supabase.
Simplicidade é requisito.

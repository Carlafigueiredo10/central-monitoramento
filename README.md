# Central de Monitoramento — Clima & Câmbio

Projeto acadêmico · UniFECAF · Disciplina: Integração de APIs
Aluna: Carla Cristine Goncalves Soares Figueiredo — RA 226005

## O que é e qual problema resolve

A **Horizonte Log** é uma empresa de logística e importação. Duas informações
definem boa parte do seu dia: o **clima em São Paulo**, que determina o risco das
entregas, e a **cotação do dólar e do euro**, que determina o custo das
importações. Cada uma vive em um site diferente, e a equipe precisa abrir várias
abas para montar um quadro que deveria ser imediato.

A **Central de Monitoramento** resolve isso em uma tela: consome duas APIs
públicas, trata os dados recebidos, guarda cada leitura em um banco gerenciado e
**gera alertas automáticos** quando as condições ultrapassam os limites definidos
pela operação. O histórico fica registrado, permitindo comparar o dia de hoje com
os anteriores.

## APIs utilizadas

| API | Uso | Por que foi escolhida |
| --- | --- | --- |
| [Open-Meteo](https://open-meteo.com/) | Temperatura, condição do tempo e probabilidade de chuva em São Paulo | API meteorológica pública, aberta e sem necessidade de chave, com dados horários confiáveis e resposta em JSON limpo. |
| [AwesomeAPI Cotações](https://docs.awesomeapi.com.br/api-de-moedas) | Cotação de USD→BRL e EUR→BRL | API brasileira de câmbio, atualizada ao longo do pregão, que entrega as duas moedas em uma única requisição. |
| [Supabase](https://supabase.com/docs/reference/javascript/introduction) | Persistência das leituras e dos alertas | Banco gerenciado sobre Postgres, com API REST autenticada e editor visual de tabelas, acessado aqui pela biblioteca oficial `@supabase/supabase-js`. |

As duas primeiras são fontes de dados; a terceira é a camada de persistência. A
comunicação com o Supabase é a que exige autenticação, e é feita inteiramente no
servidor.

## Armazenamento

A persistência usa o **Supabase**, que atende ao requisito de banco no-code do
enunciado ("Airtable ou similar"): é uma plataforma gerenciada em que as tabelas
têm um **editor visual** — o Table Editor — onde os registros podem ser
consultados, filtrados, editados e exportados diretamente pelo navegador, sem
escrever uma linha de código. A estrutura é criada uma única vez a partir de
[`supabase/schema.sql`](supabase/schema.sql), e a partir daí a operação do dia a
dia acontece pela interface.

Duas tabelas sustentam a aplicação:

- **`hl_leituras`** — uma linha por coleta, com temperatura, condição, chance de
  chuva, dólar e euro já tratados.
- **`hl_alertas`** — uma linha por alerta gerado pelas regras de negócio, com
  tipo (`Cambio` ou `Clima`) e mensagem.

## Fluxo de integração

```mermaid
flowchart TD
    U["Usuário no painel"] --> P["Painel Next.js"]
    P --> R["API Routes - servidor"]
    R --> OM["Open-Meteo<br/>clima em São Paulo"]
    R --> AW["AwesomeAPI<br/>USD e EUR"]
    OM --> T["Tratamento dos dados<br/>parse, arredondamento,<br/>tradução do código WMO"]
    AW --> T
    T --> A["Regras de alerta<br/>automação"]
    A --> S[("Supabase<br/>hl_leituras · hl_alertas")]
    S --> P
    C["Cron diário da Vercel"] --> R
```

As duas APIs externas são consultadas **em paralelo** (`Promise.all`) a partir do
servidor. O navegador nunca fala com elas diretamente e nunca vê nenhuma chave.

### Tratamento dos dados

Os dados chegam crus e são normalizados antes de qualquer uso:

- A AwesomeAPI devolve as cotações **como texto** (`"5.1932"`); elas passam por
  `parseFloat` e são arredondadas para 2 casas decimais.
- A Open-Meteo devolve a condição do tempo como um **código numérico WMO**, que é
  traduzido para uma descrição em português (`0` → "Céu limpo", `95–99` →
  "Tempestade", e assim por diante).
- A probabilidade de chuva é normalizada para um inteiro de 0 a 100.
- A temperatura é arredondada para uma casa decimal.

Como o plano gratuito da AwesomeAPI é limitado por IP, a aplicação recorre a uma
fonte de contingência ([Frankfurter](https://frankfurter.dev/)) quando a fonte
principal está indisponível, em vez de exibir erro.

## Automação

A cada leitura registrada, o servidor aplica automaticamente as regras de negócio
sobre os dados já integrados e grava os alertas resultantes:

| Regra | Alerta gerado |
| --- | --- |
| Dólar maior ou igual ao limite configurado (`ALERTA_USD`, padrão **R$ 5,50**) | `Cambio` — "Dólar acima do limite definido: R$ X,XX" |
| Probabilidade de chuva maior ou igual a **70%** | `Clima` — "Alta probabilidade de chuva hoje (X%) — risco para as entregas" |

A automação roda por dois caminhos, sempre com o mesmo código:

1. **Sob demanda**, quando alguém usa o botão *Salvar leitura* no painel. Os
   alertas disparados aparecem na tela imediatamente.
2. **Diariamente**, por um **cron da Vercel** configurado em
   [`vercel.json`](vercel.json), que chama `GET /api/cron` às 11h UTC (8h em
   Brasília). Assim o histórico se alimenta sozinho e os alertas do dia já estão
   registrados quando a equipe abre o painel.

## Autenticação e segurança

- A autenticação com o Supabase usa a **`service_role key`**, enviada como
  **Bearer token** em toda requisição feita pela biblioteca oficial. Ela fica
  exclusivamente em variável de ambiente do servidor, nunca com o prefixo
  `NEXT_PUBLIC_`, e portanto nunca chega ao navegador.
- **Row Level Security ativado** nas duas tabelas, **sem policies públicas**:
  mesmo que a URL do projeto e a chave anônima vazassem, nenhuma linha seria
  legível. O único acesso é o do servidor, pela service role.
- O endpoint `POST /api/leituras` **ignora o corpo da requisição** e refaz a busca
  nas APIs externas no servidor. Nenhum dado enviado pelo cliente entra no banco.
- O cron é protegido por **`CRON_SECRET`**, conferido antes de qualquer execução;
  sem o segredo correto a rota responde 401.
- Todas as chamadas externas têm tratamento de erro. As rotas devolvem apenas
  mensagens escritas para o usuário final — nenhum stack trace ou detalhe interno
  chega ao navegador.
- **Nenhum dado pessoal é coletado ou armazenado.** A aplicação trabalha
  exclusivamente com dados públicos de clima e câmbio, e não há login, cadastro
  nem qualquer identificação de quem usa o painel.

## Prints da aplicação

| Painel completo | Alerta disparado | Dados no Supabase |
| --- | --- | --- |
| ![Painel da Central de Monitoramento](docs/print-painel.png) | ![Alerta automático exibido no painel](docs/print-alerta.png) | ![Tabelas no Table Editor do Supabase](docs/print-supabase.png) |

## Como executar

### 1. Clonar e instalar

```bash
git clone <url-do-repositorio>
cd central-monitoramento
npm install
```

### 2. Criar o banco

No painel do Supabase, abra o **SQL Editor**, cole o conteúdo de
[`supabase/schema.sql`](supabase/schema.sql) e execute. Isso cria as tabelas
`hl_leituras` e `hl_alertas` com RLS ativado.

### 3. Configurar as variáveis de ambiente

Crie um arquivo `.env.local` na raiz (o modelo está em `.env.example`):

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `SUPABASE_URL` | Sim | Project URL do Supabase, em *Settings › API*. |
| `SUPABASE_SERVICE_ROLE_KEY` | Sim | A `service_role` key, na mesma tela. Usada apenas no servidor. |
| `ALERTA_USD` | Não | Limite do alerta de dólar. Padrão: `5.50`. |
| `CRON_SECRET` | Sim em produção | Segredo que autoriza a execução do cron diário. |

### 4. Rodar

```bash
npm run dev
```

A aplicação fica disponível em <http://localhost:3000>.

### 5. Publicar na Vercel

Importe o repositório na Vercel, cadastre as mesmas variáveis de ambiente em
*Settings › Environment Variables* e faça o deploy. O cron descrito em
`vercel.json` passa a rodar automaticamente.

**Aplicação em produção:** <https://central-monitoramento-beta.vercel.app>

---

Projeto acadêmico · UniFECAF · Carla Figueiredo

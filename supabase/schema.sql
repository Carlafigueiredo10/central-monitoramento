-- Central de Monitoramento — Horizonte Log
-- Estrutura do banco no Supabase.
-- Execute este arquivo uma única vez no SQL Editor do projeto.

-- Leituras: uma linha por coleta de clima + câmbio já tratados.
create table if not exists hl_leituras (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  temperatura numeric(4,1) not null,
  condicao text not null,
  chuva_prob int not null,
  usd numeric(6,2) not null,
  eur numeric(6,2) not null
);

-- Alertas: gerados automaticamente pelas regras de negócio a cada leitura.
create table if not exists hl_alertas (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  tipo text not null check (tipo in ('Cambio','Clima')),
  mensagem text not null
);

-- Row Level Security ativado nas duas tabelas, sem policies públicas:
-- o acesso acontece somente pelo servidor, autenticado com a service_role key.
alter table hl_leituras enable row level security;
alter table hl_alertas enable row level security;

-- Índices para as consultas do painel (últimas leituras e últimos alertas).
create index if not exists hl_leituras_created_at_idx on hl_leituras (created_at desc);
create index if not exists hl_alertas_created_at_idx on hl_alertas (created_at desc);

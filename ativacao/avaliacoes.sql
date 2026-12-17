-- Executar uma vez no SQL Editor de um projeto Supabase novo.
begin;
create table public.avaliacoes (
  id uuid primary key,
  criado_em timestamptz not null default now(),
  nome text not null default '' check (char_length(nome) <= 35),
  local text not null check (local in (
    'Centro','Jardim Alessia','Jardim Primavera','Jardim Village','Jardim Orlando Zanutto',
    'Jardim Esperança','Jardim Araucária','Jardim Kielse','Jardim Vitória','Jardim Beija-Flor',
    'Jardim Cidade Alta','Cofama Conjunto','Parque Industrial','San Marino','São Vicente',
    'Nova Brasil','São Geraldo','Lirial de São Luiz','Outro local','Prefiro não informar'
  )),
  interatividade smallint not null check (interatividade between 1 and 5),
  facilidade smallint not null check (facilidade between 1 and 5),
  visual smallint not null check (visual between 1 and 5),
  atendeu text not null check (atendeu in ('Sim','Em parte','Não')),
  mensagem text not null default '' check (char_length(mensagem) <= 600),
  autorizacao boolean not null check (autorizacao is true),
  visivel boolean not null default true
);
create index avaliacoes_data on public.avaliacoes (criado_em desc,id desc) where visivel;
alter table public.avaliacoes enable row level security;
revoke all on public.avaliacoes from public, anon, authenticated;
grant usage on schema public to anon;
grant select (id,criado_em,nome,local,interatividade,facilidade,visual,atendeu,mensagem)
  on public.avaliacoes to anon;
grant insert (id,nome,local,interatividade,facilidade,visual,atendeu,mensagem,autorizacao)
  on public.avaliacoes to anon;
create policy ler_publicadas on public.avaliacoes for select to anon using (visivel);
create policy avaliar on public.avaliacoes for insert to anon
  with check (autorizacao is true and visivel is true);

create view public.resumo_avaliacoes with (security_invoker=true) as
  select count(id) as total, avg(interatividade) as interatividade,
         avg(facilidade) as facilidade, avg(visual) as visual
    from public.avaliacoes;
revoke all on public.resumo_avaliacoes from public, anon, authenticated;
grant select on public.resumo_avaliacoes to anon;
commit;

-- Esquema do sistema da Missão Ortodoxa da Bahia.
-- perfis: uma linha por conta. cadastros: formulário público. registros: dados do app, por coleção.

create extension if not exists pgcrypto with schema extensions;

create table public.perfis (
  id uuid primary key references auth.users on delete cascade,
  nome text not null,
  email text,
  contato text,
  local text,
  nasc date,
  trad text,
  status text,
  atrib text,
  entrada date default (now() at time zone 'America/Bahia')::date,
  dia text not null default 's' check (dia in ('s','d')),
  etapa text,
  papel text not null default 'membro' check (papel in ('padre','gabriel','dionisio','membro','catec','coro','orc')),
  ativo boolean not null default true,
  foto text,
  criado_em timestamptz not null default now()
);

create table public.cadastros (
  id bigint generated always as identity primary key,
  nome text not null check (length(nome) between 2 and 120),
  email text not null check (length(email) between 5 and 160),
  contato text check (length(contato) <= 40),
  local text check (length(local) <= 120),
  nasc date,
  trad text check (length(trad) <= 60),
  status text check (length(status) <= 60),
  dia text check (dia in ('s','d')),
  dv text check (length(dv) <= 2000),
  situacao text not null default 'pend' check (situacao in ('pend','ok','rec')),
  criado_em timestamptz not null default now()
);

create table public.registros (
  colecao text not null,
  id text not null check (length(id) <= 120),
  dono uuid default auth.uid() references auth.users on delete set null,
  dados jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  primary key (colecao, id)
);
create index registros_dono on public.registros (dono);

-- Funções de acesso ----------------------------------------------------------

create function public.meu_papel() returns text
language sql stable security definer set search_path = '' as $$
  select papel from public.perfis where id = auth.uid() and ativo
$$;

create function public.gestao() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.meu_papel() in ('padre','gabriel','dionisio'), false)
$$;

create function public.adm_contas() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.meu_papel() in ('padre','gabriel'), false)
$$;

create function public.pode_ver(c text, d uuid, j jsonb) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when public.meu_papel() is null then false
    when c in ('evento','biblioteca','canto','agape_item','config','aula_link','aula_material','rsvp') then true
    when c = 'duvida' then public.gestao() or d = auth.uid() or j->>'vis' = 'pub'
    when c = 'demanda' then public.gestao() or d = auth.uid() or public.meu_papel() = 'orc'
    when c = 'demanda_priv' then d = auth.uid() or public.meu_papel() = 'gabriel'
    when c = 'tarefa' then public.gestao() or j->>'to' = public.meu_papel() or j->>'uid' = auth.uid()::text
    when c = 'presenca' then public.gestao() or d = auth.uid()
    when c in ('custo','prioridade','planilha') then public.gestao()
    else false end
$$;

create function public.pode_inserir(c text, i text, d uuid, j jsonb) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when public.meu_papel() is null or d is distinct from auth.uid() then false
    when c in ('evento','biblioteca','canto','config','aula_link','aula_material','custo','prioridade','tarefa','planilha') then public.gestao()
    when c in ('duvida','demanda','rsvp','agape_item') then true
    when c = 'demanda_priv' then exists (select 1 from public.registros r where r.colecao = 'demanda' and r.id = i and r.dono = auth.uid())
    when c = 'presenca' then exists (select 1 from public.registros r where r.colecao = 'aula_link' and r.id = j->>'ev' and r.dados->>'on' = 'on')
    else false end
$$;

create function public.pode_alterar(c text, d uuid, j jsonb) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when public.meu_papel() is null then false
    when c in ('evento','biblioteca','canto','config','aula_link','aula_material','custo','prioridade','planilha') then public.gestao()
    when c = 'duvida' then public.gestao() or d = auth.uid()
    when c = 'demanda' then public.meu_papel() in ('gabriel','orc') or d = auth.uid()
    when c = 'demanda_priv' then d = auth.uid() or public.meu_papel() = 'gabriel'
    when c = 'agape_item' then true
    when c = 'tarefa' then public.gestao() or j->>'to' = public.meu_papel() or j->>'uid' = auth.uid()::text
    when c = 'rsvp' then d = auth.uid()
    else false end
$$;

create function public.pode_apagar(c text, d uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when public.meu_papel() is null then false
    when c = 'rsvp' then d = auth.uid()
    when c in ('demanda','demanda_priv') then public.meu_papel() = 'gabriel'
    when c = 'agape_item' then public.gestao() or d = auth.uid()
    else public.gestao() end
$$;

-- Gatilhos -------------------------------------------------------------------

create function public.registros_antes() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p text := public.meu_papel(); a text; b text;
begin
  new.atualizado_em := now();
  if tg_op = 'UPDATE' then
    new.dono := old.dono;
    new.criado_em := old.criado_em;
    if new.colecao = 'demanda' and auth.uid() is not null then
      a := old.dados->>'s'; b := new.dados->>'s';
      if p = 'gabriel' then
        null;
      elsif p = 'orc' and a in ('orc','cot') and b in ('orc','cot','aval') then
        null;
      elsif old.dono = auth.uid() and (a = b or (a = 'pix' and b = 'pagar')) then
        if new.dados->'q' is distinct from old.dados->'q' or new.dados ? 'del' then
          raise exception 'Alteração não permitida nesta etapa';
        end if;
      else
        raise exception 'Alteração não permitida nesta etapa';
      end if;
    end if;
  end if;
  return new;
end $$;
create trigger registros_antes before insert or update on public.registros
  for each row execute function public.registros_antes();

create function public.perfis_antes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and not public.adm_contas() then
    new.papel := old.papel;
    new.ativo := old.ativo;
    if not public.gestao() then
      new.etapa := old.etapa;
      new.entrada := old.entrada;
    end if;
  end if;
  return new;
end $$;
create trigger perfis_antes before update on public.perfis
  for each row execute function public.perfis_antes();

-- Políticas -------------------------------------------------------------------

alter table public.perfis enable row level security;
alter table public.cadastros enable row level security;
alter table public.registros enable row level security;

create policy perfis_ver on public.perfis for select to authenticated
  using (id = (select auth.uid()) or (select public.gestao()));
create policy perfis_alterar on public.perfis for update to authenticated
  using (id = (select auth.uid()) or (select public.gestao()))
  with check (id = (select auth.uid()) or (select public.gestao()));

create policy cadastros_enviar on public.cadastros for insert to anon, authenticated
  with check (situacao = 'pend');
create policy cadastros_ver on public.cadastros for select to authenticated
  using ((select public.gestao()));
create policy cadastros_alterar on public.cadastros for update to authenticated
  using ((select public.adm_contas())) with check ((select public.adm_contas()));
create policy cadastros_apagar on public.cadastros for delete to authenticated
  using ((select public.adm_contas()));

create policy registros_ver on public.registros for select to authenticated
  using (public.pode_ver(colecao, dono, dados));
create policy registros_inserir on public.registros for insert to authenticated
  with check (public.pode_inserir(colecao, id, dono, dados));
create policy registros_alterar on public.registros for update to authenticated
  using (public.pode_alterar(colecao, dono, dados))
  with check (public.pode_alterar(colecao, dono, dados));
create policy registros_apagar on public.registros for delete to authenticated
  using (public.pode_apagar(colecao, dono));

revoke all on function public.pode_ver(text, uuid, jsonb), public.pode_inserir(text, text, uuid, jsonb),
  public.pode_alterar(text, uuid, jsonb), public.pode_apagar(text, uuid) from anon;

alter publication supabase_realtime add table public.registros, public.perfis, public.cadastros;

-- Contas (criadas pela gestão, sem depender de e-mail) e armazenamento de arquivos.

create function public._nova_conta(p_email text, p_nome text, p_senha text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare u uuid := gen_random_uuid(); e text := lower(trim(p_email));
begin
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'E-mail inválido'; end if;
  if exists (select 1 from auth.users where email = e) then raise exception 'Já existe uma conta com este e-mail'; end if;
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current,
    phone_change, phone_change_token, reauthentication_token)
  values ('00000000-0000-0000-0000-000000000000', u, 'authenticated', 'authenticated', e,
    extensions.crypt(p_senha, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('nome', p_nome), now(), now(),
    '', '', '', '', '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), u, u::text, jsonb_build_object('sub', u::text, 'email', e, 'email_verified', true), 'email', now(), now(), now());
  return u;
end $$;
revoke all on function public._nova_conta(text, text, text) from public, anon, authenticated;

create function public._senha() returns text
language sql volatile set search_path = '' as $$
  select 'missao-' || substr(md5(gen_random_uuid()::text), 1, 4) || '-' || substr(md5(gen_random_uuid()::text), 1, 4)
$$;
revoke all on function public._senha() from public, anon, authenticated;

-- Libera o acesso de um cadastro: cria a conta, o perfil e a dúvida enviada no cadastro.
create function public.liberar_cadastro(p_cadastro bigint, p_papel text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.cadastros; u uuid; s text := public._senha();
begin
  if not public.adm_contas() then raise exception 'Só a administração libera acessos'; end if;
  select * into c from public.cadastros where id = p_cadastro and situacao = 'pend';
  if not found then raise exception 'Cadastro não encontrado'; end if;
  u := public._nova_conta(c.email, c.nome, s);
  insert into public.perfis (id, nome, email, contato, local, nasc, trad, status, atrib, dia, etapa, papel)
  values (u, c.nome, lower(c.email), c.contato, c.local, c.nasc, c.trad, c.status, 'Site', coalesce(c.dia, 's'),
    case when p_papel in ('catec','membro') then 'Triagem pendente' end, p_papel);
  if coalesce(trim(c.dv), '') <> '' then
    insert into public.registros (colecao, id, dono, dados) values ('duvida', 'd' || floor(extract(epoch from now()) * 1000)::bigint, u,
      jsonb_build_object('who', split_part(c.nome, ' ', 1), 'q', c.dv, 'st', 'wait', 'vis', 'priv',
        'm', jsonb_build_array(jsonb_build_object('f', 'a', 't', c.dv))));
  end if;
  update public.cadastros set situacao = 'ok' where id = c.id;
  return jsonb_build_object('id', u, 'email', lower(c.email), 'senha', s, 'nome', c.nome);
end $$;

-- Cria uma conta sem cadastro (equipe, coro, orçamentista).
create function public.criar_conta(p_nome text, p_email text, p_papel text, p_dia text default 's') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid; s text := public._senha();
begin
  if not public.adm_contas() then raise exception 'Só a administração cria contas'; end if;
  if coalesce(trim(p_nome), '') = '' then raise exception 'Informe o nome'; end if;
  u := public._nova_conta(p_email, trim(p_nome), s);
  insert into public.perfis (id, nome, email, dia, papel, etapa)
  values (u, trim(p_nome), lower(trim(p_email)), coalesce(p_dia, 's'), p_papel,
    case when p_papel in ('catec','membro') then 'Triagem pendente' end);
  return jsonb_build_object('id', u, 'email', lower(trim(p_email)), 'senha', s, 'nome', trim(p_nome));
end $$;

create function public.redefinir_senha(p_usuario uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s text := public._senha(); e text;
begin
  if not public.adm_contas() then raise exception 'Só a administração redefine senhas'; end if;
  update auth.users set encrypted_password = extensions.crypt(s, extensions.gen_salt('bf')), updated_at = now()
    where id = p_usuario returning email into e;
  if e is null then raise exception 'Conta não encontrada'; end if;
  return jsonb_build_object('email', e, 'senha', s);
end $$;

-- A própria pessoa troca o e-mail de acesso (não há envio de e-mail de confirmação).
create function public.trocar_email(p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(p_email));
begin
  if auth.uid() is null then raise exception 'Entre na sua conta'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'E-mail inválido'; end if;
  if exists (select 1 from auth.users where email = e and id <> auth.uid()) then raise exception 'Este e-mail já está em uso'; end if;
  update auth.users set email = e, updated_at = now() where id = auth.uid();
  update auth.identities set identity_data = identity_data || jsonb_build_object('email', e), updated_at = now()
    where user_id = auth.uid() and provider = 'email';
  update public.perfis set email = e where id = auth.uid();
end $$;

-- Nomes da equipe, para mostrar a todos quem é o catequista de cada horário.
create function public.equipe() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(papel, nome), '{}'::jsonb) from (
    select distinct on (papel) papel, nome from public.perfis
    where ativo and papel in ('padre','gabriel','dionisio') order by papel, criado_em) t
  where public.meu_papel() is not null
$$;

revoke all on function public.liberar_cadastro(bigint, text), public.criar_conta(text, text, text, text),
  public.redefinir_senha(uuid), public.trocar_email(text), public.equipe() from public, anon;
grant execute on function public.liberar_cadastro(bigint, text), public.criar_conta(text, text, text, text),
  public.redefinir_senha(uuid), public.trocar_email(text), public.equipe() to authenticated;

-- Arquivos --------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit) values
  ('gravacoes', 'gravacoes', false, 52428800),
  ('fontes', 'fontes', true, 52428800),
  ('coro', 'coro', true, 52428800),
  ('fotos', 'fotos', true, 5242880);

create policy arquivos_gravacoes_ver on storage.objects for select to authenticated
  using (bucket_id = 'gravacoes' and (select public.meu_papel()) is not null);
create policy arquivos_gestao_enviar on storage.objects for insert to authenticated
  with check (bucket_id in ('gravacoes','fontes','coro') and (select public.gestao()));
create policy arquivos_gestao_alterar on storage.objects for update to authenticated
  using (bucket_id in ('gravacoes','fontes','coro') and (select public.gestao()));
create policy arquivos_gestao_apagar on storage.objects for delete to authenticated
  using (bucket_id in ('gravacoes','fontes','coro') and (select public.gestao()));
create policy arquivos_foto_enviar on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy arquivos_foto_alterar on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy arquivos_foto_apagar on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Funções de apoio: só para quem entrou; gatilhos não são chamáveis pela API.
revoke execute on function public.meu_papel(), public.gestao(), public.adm_contas(),
  public.pode_ver(text, uuid, jsonb), public.pode_inserir(text, text, uuid, jsonb),
  public.pode_alterar(text, uuid, jsonb), public.pode_apagar(text, uuid),
  public.registros_antes(), public.perfis_antes() from public, anon;
revoke execute on function public.registros_antes(), public.perfis_antes() from authenticated;
grant execute on function public.meu_papel(), public.gestao(), public.adm_contas(),
  public.pode_ver(text, uuid, jsonb), public.pode_inserir(text, text, uuid, jsonb),
  public.pode_alterar(text, uuid, jsonb), public.pode_apagar(text, uuid) to authenticated;

-- A gestão lista e apaga arquivos públicos; cada pessoa lista as próprias fotos.
create policy arquivos_gestao_listar on storage.objects for select to authenticated
  using (bucket_id in ('fontes','coro') and (select public.gestao()));
create policy arquivos_foto_listar on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

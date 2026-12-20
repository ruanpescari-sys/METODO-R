# App de Treinamento Método R — versão externa

App com **link próprio**, para o aluno acessar pelo celular (iPhone e Android),
instalar na tela inicial e registrar o treino. Treinador entra com e-mail e
senha; aluno entra direto pelo **link de convite** dele
(`https://metodor.netlify.app/?aluno=CODIGO`), sem digitar nada — o código
continua como alternativa manual na tela de entrada.

## O que já funciona

- **Treinador:** painel (quem treinou hoje, inativos, vencimentos), lista rápida
  de alunos com busca, adicionar aluno, começar do zero, copiar treino de outro
  aluno, convite por link próprio para WhatsApp (aluno entra direto, sem código).
- **Divisões prontas e editáveis:** Full Body 3x, AB, AB 2x, Push Pull Legs,
  Push Pull Legs + Upper/Lower, ABC, ABCD, ABCDE e Quadríceps e Glúteo 5x
  (Quadríceps/Glúteo Máximo, Superior Completo, Posterior/Glúteo Médio,
  Superior 2, Reforço). Nomes da divisão, dos dias e dos exercícios editáveis.
- **Programação da semana** segunda a domingo, com descanso e treino de hoje: o treinador arrasta ⠿ para trocar os treinos de dia (celular e computador). Ao lado de cada exercício, o botão ⋮ abre a aba de opções (estilo PersonalGO): ↕️ sequência do treino (arrastar ⠿ ou ↑↓), ⏱ tempo de descanso (−/+ 15s ou digitar) e ⇄ substituir o exercício (biblioteca por grupamento ou nome livre), além de ✏️ editar. O nome do método aparece num selo ao lado de cada exercício e pode ser trocado no painel ⋮.
- **Exercícios:** vídeo de execução (YouTube/Instagram/MP4), método (séries
  fixas, pirâmides, drop set, rest-pause, bi-set, super série, cluster),
  séries, faixa de repetições editável (8-12 de exemplo), intervalo com
  cronômetro, acrescentar/retirar/reordenar.
- **Aluno registra** carga e repetições por série; última carga aparece,
  com sugestão de progressão e aviso de recorde. Volume, volume load e
  gráficos por semana e por grupamento. Finalizar treino e histórico.
- **Acompanhamento:** check-in (peso, dores, sono, medidas), fotos de evolução,
  ciclo menstrual com leitura por fase, cardio e hábitos, comentários e link
  de vídeo do aluno para correção, anamnese básica completa (aba Avaliação; aluno responde o essencial pelo convite),
  avaliações com adipômetro Pollock 3 e 7 dobras (densidade, % de gordura Siri,
  massa gorda/magra), circunferências, histórico e gráficos de evolução.
  Cada aluno tem ícones 🏋️ Treino · 📋 Avaliação · 📈 Evolução na lista e no
  perfil dele; o aluno abre pelo convite no treino do dia e toca nos ícones
  do perfil para ver avaliação e gráficos (nada abre automaticamente).
  Para ativar no banco, rode `supabase/avaliacoes.sql` no SQL Editor do Supabase.
- **Chat treinador ↔ aluno:** aluno manda mensagem pelo link de convite;
  treinador vê as conversas por aluno e responde. Sem push por enquanto —
  mensagens aparecem ao abrir/atualizar a aba Chat. Para ativar no banco,
  rode `supabase/chat.sql` no SQL Editor do Supabase.
- **Plano e vencimento** com aviso 7 dias antes e link para o site de
  pagamentos. **PDF do planejamento** pelo botão de imprimir.
- **PWA instalável:** botão “Colocar na tela inicial” (Android instala com um
  toque; iPhone mostra o passo a passo do Safari).

> Sem o Supabase configurado, o app roda em **modo local** (dados salvos no
> navegador de quem abre) — ótimo para testar, mas cada celular fica com os
> seus dados. Para o aluno registrar e você acompanhar de outro aparelho, é
> preciso ligar o Supabase (passos abaixo).

## Passo a passo para colocar no ar (grátis)

### 1. Criar o banco no Supabase
1. Acesse <https://supabase.com> e crie a conta gratuita (pode entrar com o Google).
2. **New project** → nome `metodo-r`, crie uma senha do banco e guarde.
3. No menu **SQL Editor**, cole todo o conteúdo de `supabase/schema.sql` e clique **Run**.
4. Em **Authentication → Users**, crie o seu usuário de treinador (seu e-mail e uma senha).
5. Em **Settings → API**, copie a **Project URL** e a chave **anon public**.
6. Cole os dois em `config.js` (`supabaseUrl` e `supabaseAnonKey`).
   ⚠️ Nunca cole a chave `service_role` no app.

### 2. Publicar o site (link do app)
Opção A — **Netlify** (arrastar e soltar):
1. Acesse <https://app.netlify.com>, crie a conta gratuita.
2. Arraste a pasta `app-metodo-r-externo` inteira para a área de deploy.
3. Pronto: você recebe um link tipo `https://metodo-r.netlify.app`.

Opção B — **Vercel**: crie a conta em <https://vercel.com>, importe a pasta
como projeto estático (sem build) e publique.

Depois, se quiser, dá para trocar o nome do link nas configurações do
Netlify/Vercel ou ligar um domínio próprio.

### 3. Enviar para o aluno
1. Abra o link do app e entre como treinador.
2. Aba **Alunos** → adicione o aluno escolhendo a divisão e confira o selo
   “✅ salvo no banco” (se estiver “⚠️ só neste aparelho”, toque em **Reenviar**).
3. Toque em **Enviar convite**: abre o compartilhamento (ou copia a mensagem
   pronta com o link próprio do aluno).
4. Envie no WhatsApp do aluno. Ele toca no link e já cai no treino dele, sem
   digitar nada; depois coloca o app na tela inicial.

## Arquivos

| Arquivo | Para quê |
|---|---|
| `index.html` | Página do app |
| `styles.css` | Visual navy/dourado Método R |
| `app.js` | Toda a lógica (divisões, treino, gráficos, acompanhamento) |
| `config.js` | **Onde colar URL e chave do Supabase** |
| `manifest.webmanifest` + `sw.js` + `icons/` | Instalação na tela inicial (PWA) |
| `supabase/schema.sql` | Tabelas, segurança (RLS) e acesso do aluno pelo link de convite/código |
| `supabase/chat.sql` | Chat treinador ↔ aluno (rodar uma vez no SQL Editor) |
| `supabase/avaliacoes.sql` | Anamnese + avaliações Pollock/circunferências (rodar uma vez no SQL Editor) |
| `supabase/permissoes.sql` | Permissões das tabelas para o treinador logado |
| `supabase/biblioteca-videos.sql` | Biblioteca de vídeos reutilizável (rodar uma vez no SQL Editor) |

## Segurança, em linguagem simples

- O aluno **não cria conta** e só enxerga o próprio treino: o link de convite
  carrega o código dele, que é
  conferido no servidor (funções RPC do schema), e as tabelas ficam fechadas
  para quem não é o treinador dono (RLS).
- A chave `anon public` pode ficar no `config.js`; quem protege os dados é o RLS.
- Fotos de evolução vão para um bucket **privado** do Supabase Storage.
- Não compartilhe códigos de aluno entre alunos; se vazar, gere outro.

## Limites honestos desta versão

- A interface já lê o aluno pelo código via Supabase (`student_by_code`) e o
  schema já tem a gravação de séries (`student_save_log`); a sincronização
  completa de todas as telas (check-in, fotos, comentários) com o banco é a
  próxima etapa depois que as contas forem criadas e testadas com você.
- Cobrança automática dentro do app não existe aqui: ficam o aviso de
  vencimento 7 dias antes e o link para o site de pagamentos.
- Sem internet, o app abre pela tela inicial (PWA), mas registros novos
  precisam de conexão para sincronizar quando o Supabase estiver ligado.

## Atualizações, avisos, cobrança, fotos e grupo de dúvidas

- **Aluno sempre atualizado:** o service worker só guarda os arquivos do app
  (nunca dados do banco). Ao abrir pelo convite, ao voltar para o app e a cada
  minuto com o app aberto, o aluno recarrega treino/semana/avaliação/fotos do
  Supabase — o que o treinador salvou aparece sem reinstalar nada.
- **Avisos:** sino 🔔 dentro do app (mensagem nova, treino finalizado,
  vencimento) + notificação do aparelho quando o navegador permite, com o app
  aberto ou em segundo plano. **Push com o app totalmente fechado** exige
  servidor: gerar chaves VAPID, colar a pública em `config.js`
  (`vapidPublicKey`) e enviar via Supabase Edge Function usando a tabela
  `push_subscriptions` (criada pelo `supabase/melhorias.sql`). Sem isso, não
  prometa aviso com o app fechado.
- **Cobrança:** em Check-in → Plano e cobrança o treinador define plano, valor,
  vencimento, ciclo, link de pagamento (vazio = site Método R) e bloqueio
  suave opcional; “Marcar como pago e renovar” avança o vencimento. O aluno vê
  aviso 7 dias antes/no vencimento e o botão Pagar agora.
- **Fotos antes/depois:** aba Evolução; foto é comprimida no aparelho e
  sincronizada (aluno e treinador veem as mesmas). Toque em duas para comparar.
- **Grupo de dúvidas no WhatsApp:** o link do grupo já vem como padrão em
  `config.js` (`whatsappGroupUrl`), então o aluno já vê o botão no treino e
  no chat sem o treinador colar nada. Para trocar, cole outro link de convite
  em Início → Grupo de dúvidas no WhatsApp → Salvar (o colado prevalece);
  apagar o campo e salvar desativa o botão.
- **SQL desta atualização:** rodar `supabase/melhorias.sql` uma vez no SQL
  Editor (ou o `supabase/corrigir-tudo.sql`, que já inclui tudo).

## Publicação automática (GitHub + Netlify) — sem zip

Uma vez só:

1. No GitHub (github.com), toque em **New repository**, nome `app-metodo-r`, **Private** ou Public, e crie **sem** README/.gitignore.
2. Na página do repositório vazio, use **uploading an existing file** e arraste todos os arquivos desta pasta (menos `print-treino.png`, se quiser). Confirme o commit.
3. No Netlify, abra o site **metodor** → **Site configuration → Build & deploy → Continuous deployment → Link repository** → GitHub → autorize e escolha `app-metodo-r`.
4. Configuração: **Build command** vazio, **Publish directory** `.` (raiz; já vai no `netlify.toml`). Salve e aguarde o deploy.

Pronto: a cada atualização enviada ao GitHub, o Netlify publica sozinho em https://metodor.netlify.app. Zip nunca mais.

SQL continua só quando entrar função nova de banco: Supabase → SQL Editor → colar o arquivo indicado → Run.

## Migração para GitHub Pages (sem Netlify)

O app funciona em subpasta (`usuario.github.io/app-metodo-r/`): caminhos,
manifest, service worker e link de convite são relativos. Uma vez só:

1. GitHub → **New repository** → nome `app-metodo-r`, **Public** (no plano
   grátis, Pages exige repositório público; os dados dos alunos seguem
   protegidos pelo RLS do Supabase), sem README/.gitignore.
2. No repositório vazio, **uploading an existing file** → subir todos os
   arquivos e pastas do app (`index.html`, `app.js`, `styles.css`,
   `config.js`, `sw.js`, `manifest.webmanifest`, `.nojekyll`, `icons/`,
   `supabase/`, `README.md`) → confirmar o commit.
3. **Settings → Pages** → Source: **Deploy from a branch** → branch `main`,
   pasta `/ (root)` → **Save**.
4. Aguardar 1–2 minutos: o app abre em
   `https://SEU-USUARIO.github.io/app-metodo-r/`.

Depois disso, cada atualização enviada ao GitHub publica sozinha nesse
endereço. O convite do aluno passa a ser gerado com o novo endereço
automaticamente; convites antigos do Netlify continuam abrindo a versão
antiga enquanto ela estiver no ar — reenvie o convite pelo app novo.

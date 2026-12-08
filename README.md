# SenacScholar

Vitrine pública de projetos e artigos acadêmicos da Faculdade Senac Joinville. A navegação usa busca, categorias e cartões como referência de experiência do Airbnb, com identidade visual azul e laranja e ilustrações locais próprias.

## Telas

Capturas feitas com os exemplos fictícios de `npm run db:demo`, em tela de 1280 × 800 e em celular de 390 × 844.

### Área pública

<table>
<tr>
<td width="50%"><img src="docs/imagens/telas/home.png" alt="Página inicial"><br><sub>Página inicial</sub></td>
<td width="50%"><img src="docs/imagens/telas/home-objetivos.png" alt="Objetivos e edições da mostra"><br><sub>Objetivos e edições da mostra</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/imagens/telas/catalogo.png" alt="Vitrine com filtros e contagem por área"><br><sub>Vitrine com filtros e contagem por área</sub></td>
<td width="50%"><img src="docs/imagens/telas/catalogo-busca.png" alt="Resultado de uma pesquisa"><br><sub>Resultado de uma pesquisa</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/imagens/telas/detalhe.png" alt="Página do trabalho"><br><sub>Página do trabalho</sub></td>
<td width="50%"><img src="docs/imagens/telas/detalhe-ficha.png" alt="Autores, orientadores, instituição e palavras-chave"><br><sub>Autores, orientadores, instituição e palavras-chave</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/imagens/telas/contato.png" alt="Contato"><br><sub>Contato</sub></td>
<td width="50%"><img src="docs/imagens/telas/privacidade.png" alt="Privacidade e dados pessoais (LGPD)"><br><sub>Privacidade e dados pessoais (LGPD)</sub></td>
</tr>
</table>

### Celular

<p>
<img src="docs/imagens/telas/mobile-home.png" alt="Celular: Início" width="260">
<img src="docs/imagens/telas/mobile-catalogo.png" alt="Celular: Vitrine" width="260">
<img src="docs/imagens/telas/mobile-detalhe.png" alt="Celular: Página do trabalho" width="260">
</p>

### Área administrativa

<table>
<tr>
<td width="50%"><img src="docs/imagens/telas/admin-login.png" alt="Login da área administrativa"><br><sub>Login da área administrativa</sub></td>
<td width="50%"><img src="docs/imagens/telas/admin-painel.png" alt="Painel com indicadores"><br><sub>Painel com indicadores</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/imagens/telas/admin-trabalhos.png" alt="Lista de trabalhos"><br><sub>Lista de trabalhos</sub></td>
<td width="50%"><img src="docs/imagens/telas/admin-formulario.png" alt="Cadastro e edição de trabalho"><br><sub>Cadastro e edição de trabalho</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/imagens/telas/admin-edicoes.png" alt="Gerenciamento de edições"><br><sub>Gerenciamento de edições</sub></td>
<td width="50%"></td>
</tr>
</table>

## Tecnologia e arquitetura

- **Backend:** Node.js, TypeScript, Express 5 e MySQL 8.4.
- **Frontend:** páginas EJS, CSS responsivo e JavaScript.
- **Autenticação:** sessões persistidas no MySQL e senhas com bcrypt.
- **Arquivos:** Multer, processamento de imagens com Sharp e armazenamento local.

As pastas estão separadas, mas o frontend é renderizado pelo backend. A aplicação inteira abre em **http://localhost:3000**. Não é necessário iniciar um servidor separado para o frontend.

```text
SenacScholar/
├── backend/
│   ├── database/schema.sql    # Modelo relacional
│   ├── scripts/              # Controle da instalação local do MySQL
│   ├── src/
│   │   ├── config/            # Conexão e configuração
│   │   ├── controllers/       # Fluxos públicos e administrativos
│   │   ├── middleware/        # Autenticação e perfis
│   │   ├── models/            # Consultas e transações
│   │   ├── routes/            # Rotas HTTP
│   │   └── scripts/           # Migração, carga e backup
│   ├── uploads/              # Imagens e PDFs; ignorados pelo Git
│   ├── backups/              # Exportações locais; ignoradas pelo Git
│   └── .env                  # Segredos locais; ignorado pelo Git
├── frontend/
│   ├── views/                # Templates EJS públicos e administrativos
│   ├── public/               # CSS, JavaScript, favicon e capas
│   └── scripts/              # Preparação dos recursos
├── scripts/dev.cjs           # Inicialização de desenvolvimento
└── docs/                     # Requisitos e conferências realizadas
```

## Ambiente desta máquina

O projeto correto fica em:

```text
C:\Users\danilo.silva1\OneDrive - SENAC-SC\Documentos\faculdade\4a fase\fullstack\recuperacao\SenacScholar
```

Node.js 24.11.0, npm 11.6.1 e Git já estavam disponíveis. Foi instalado **MySQL Community Server 8.4.13**, com conexão em `127.0.0.1:3306`, e configurado um banco e usuário próprios chamados `senac_scholar`.

O servidor MySQL foi instalado para o usuário Windows, sem serviço do sistema:

- Programa: `%LOCALAPPDATA%\Programs\MySQL\mysql-8.4.13.1-winx64`.
- Dados e configuração: `%LOCALAPPDATA%\MySQL\VitrineAcademica`.
- O nome dessa pasta pertence à instalação local compartilhada; o banco deste projeto é `senac_scholar`.
- MySQL Workbench já estava disponível. PHP e XAMPP não são dependências deste projeto TypeScript.

A configuração local da instância contém credenciais administrativas. Não a envie junto com o projeto.

## Executar agora no Windows

No PowerShell:

```powershell
Set-Location -LiteralPath 'C:\Users\danilo.silva1\OneDrive - SENAC-SC\Documentos\faculdade\4a fase\fullstack\recuperacao\SenacScholar'
npm run dev
```

Esse comando inicia a instância local configurada do MySQL, se estiver parada, e o servidor com recarga automática. Abra:

- Página pública: http://localhost:3000
- Catálogo: http://localhost:3000/projetos
- Administração: http://localhost:3000/admin
- Verificação de conexão: http://localhost:3000/health

Para encerrar o servidor, pressione **Ctrl+C**. O MySQL permanece disponível; pare-o com `npm run db:stop` quando nenhum outro projeto estiver usando a instância.

### Primeiro acesso

O administrador local usa `admin@senac.local`. Consulte a senha em **`backend/.env`**, variável `ADMIN_PASSWORD`. Ela foi gerada para esta instalação e não é publicada na documentação.

O comando `db:seed` cria a conta apenas quando ela ainda não existe; mudar `ADMIN_PASSWORD` depois não altera uma conta já cadastrada. Para trocar a senha, entre como administrador e use **Usuários**.

## Instalar em outra máquina

### Pré-requisitos

- Node.js **22.12 ou superior**, com npm.
- MySQL 8.4 disponível e um banco UTF-8.
- `mysqldump` para exportar backups.

Na raiz:

```powershell
npm run setup
Copy-Item backend/.env.example backend/.env
```

Edite `backend/.env` com suas credenciais. Gere uma chave de sessão, por exemplo:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Com uma conta administrativa do MySQL, crie o banco e um usuário exclusivo. Substitua a senha de exemplo:

```sql
CREATE DATABASE senac_scholar CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'senac_scholar'@'127.0.0.1' IDENTIFIED BY 'substitua-por-uma-senha-unica';
GRANT ALL PRIVILEGES ON senac_scholar.* TO 'senac_scholar'@'127.0.0.1';
```

O host do usuário deve corresponder à conexão configurada. O usuário precisa criar tabelas para executar a migração e preparar o armazenamento das sessões.

```powershell
npm run db:migrate
npm run db:seed
# Opcional: exemplos acadêmicos fictícios, somente se não houver trabalhos.
npm run db:demo
npm run dev
```

A migração cria tabelas ausentes e acrescenta os campos de artigo sem apagar registros. O banco deve existir antes dela. O comando `db:demo` não sobrescreve uma coleção que já tenha trabalhos.

Os comandos `db:start`, `db:stop` e `db:status` controlam a instalação Windows configurada nesta máquina. Em outra instalação, inicie o serviço MySQL pelos recursos do seu sistema. O servidor pode ser iniciado diretamente com `npm --prefix backend run dev` caso você gerencie o banco externamente.

## Configuração

| Variável | Finalidade |
| --- | --- |
| `PORT` | Porta HTTP; padrão 3000 |
| `APP_ORIGIN` | Origem pública exata, incluindo protocolo e porta; usada para validar formulários |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Conexão MySQL |
| `SESSION_SECRET` | Chave aleatória de sessão, com pelo menos 32 caracteres em produção |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Conta inicial criada pelo seed |
| `DEMO_MODE` | Exibe aviso de conteúdo fictício quando `true` |
| `CONTACT_EMAIL` | E-mail exibido na página de contato e usado para pedidos da LGPD; opcional |
| `MYSQLDUMP_BIN` | Executável ou caminho completo do mysqldump |
| `NODE_ENV` | `development` ou `production` |
| `TRUST_PROXY` | `1` somente atrás de um proxy confiável |

Se alterar a porta, atualize também `APP_ORIGIN`.

## Funcionalidades

### Consulta pública

- Página de apresentação, objetivos da mostra, áreas, indicadores, trabalhos em destaque e acesso às edições.
- Páginas de contato e de privacidade (LGPD).
- Catálogo de projetos e artigos publicados.
- Busca por título, resumo, autor, curso, instituição, ano e palavras-chave.
- Filtros combinados por edição, área, curso, ano, tipo e instituição.
- Ficha com autores, professor responsável, colaboradores, instituição, área/subárea, resumo, texto, imagens, PDFs e links.
- Favoritos salvos apenas no navegador, sem criação de conta pública.
- Rascunhos e arquivados indisponíveis na consulta pública.

### Administração

- Login, logout e painel de indicadores.
- Cadastro e edição de trabalhos; exclusão reservada a administradores.
- Situações: rascunho, publicado e arquivado.
- Gestão de áreas, instituições, autores, professores, edições e usuários.
- Perfil editor para edição de trabalhos; cadastros estruturais e usuários restritos ao administrador.
- Proteção contra exclusão de registros vinculados e contra exclusão/rebaixamento da própria conta administrativa.

### Regras do cadastro

- Título de 5 a 220 caracteres e resumo de 30 a 6.000.
- Curso, unidade curricular, área, instituição e edição obrigatórios.
- De 1 a 5 autores distintos.
- Um professor responsável, informado primeiro, e até 3 colaboradores.
- Até 12 palavras-chave, com até 80 caracteres cada.
- Texto de projeto/artigo de até 50 KB.
- Links HTTP ou HTTPS, com até 500 caracteres.
- Até 10 materiais adicionais por envio, além da capa; cada arquivo com até 10 MB.
- JPG, PNG e WebP são reprocessados para WebP, com até 1.600 px; PDFs têm a assinatura inicial verificada.
- A capa e os materiais existentes são mantidos ao editar sem enviar novos arquivos.

Os materiais acumulam entre edições do cadastro. Na edição do trabalho, a seção **Materiais cadastrados** permite remover a capa ou cada anexo individualmente. Ao remover um anexo, trocar a capa ou excluir o trabalho, os arquivos enviados também são apagados de `backend/uploads/`.

## Comandos

| Comando na raiz | Ação |
| --- | --- |
| `npm run setup` | Instala dependências de backend e frontend |
| `npm run dev` | Inicia o banco local configurado e o servidor em desenvolvimento |
| `npm run build` | Compila TypeScript e confere os recursos do frontend |
| `npm start` | Executa `backend/dist/server.js`, após o build |
| `npm run db:status` | Consulta a instância MySQL local |
| `npm run db:migrate` | Prepara o esquema sem apagar dados |
| `npm run db:seed` | Cria os cadastros iniciais e o administrador |
| `npm run db:demo` | Insere exemplos fictícios se a vitrine estiver vazia |
| `npm run db:backup` | Exporta SQL e copia os uploads |

## Rotas principais

| Método | Rota | Acesso |
| --- | --- | --- |
| GET | `/`, `/projetos`, `/projetos/:id` | Público, somente publicados |
| GET | `/contato`, `/privacidade` | Público |
| GET | `/health` | Público, verifica conexão |
| GET/POST | `/admin/login` | Público, tentativas limitadas |
| POST | `/admin/logout` | Encerra sessão |
| GET | `/admin`, `/admin/projects` | Editor e administrador |
| GET/POST | `/admin/projects/new`, `/admin/projects` | Formulário e criação, respectivamente |
| GET/POST | `/admin/projects/:id/edit`, `/admin/projects/:id` | Formulário e atualização, respectivamente |
| POST | `/admin/projects/:id/delete` | Administrador |
| POST | `/admin/projects/:id/cover/delete`, `/admin/projects/:id/files/:fileId/delete` | Editor e administrador; remove capa ou anexo |
| GET/POST | `/admin/areas`, `/admin/institutions`, `/admin/editions`, `/admin/authors`, `/admin/mentors`, `/admin/users` | Administrador |

A aplicação usa formulários e renderização HTML. Não expõe uma API REST separada para um frontend React.

## Banco de dados

Entidades principais: usuários, edições, áreas, instituições, trabalhos, autores, professores, palavras-chave e arquivos. As tabelas de associação representam relações entre trabalhos e autores, professores e palavras-chave. Um professor da associação recebe a marca de responsável.

As consultas usam parâmetros e os vínculos do trabalho são salvos em transação. A subárea é um campo textual do trabalho; ainda não possui tabela nem cadastro separado. Curso e unidade curricular também são campos do trabalho.

## Backup e recuperação

```powershell
npm run db:backup
```

Cada execução cria `backend/backups/<data-UTC>/`, contendo `database.sql`, `uploads/` e o marcador `COMPLETE`. Só trate como concluída uma cópia com esse marcador. Se necessário, configure o caminho completo de `MYSQLDUMP_BIN` em `backend/.env`.

Para recuperar:

1. Pare a aplicação e faça uma cópia do estado atual.
2. Crie um banco de destino vazio, com o mesmo conjunto de caracteres.
3. Importe o SQL com o cliente MySQL ou Workbench. No terminal, substitua o caminho e informe a senha quando solicitada:

   ```powershell
   mysql.exe -h 127.0.0.1 -P 3306 -u senac_scholar -p senac_scholar --execute="source C:/caminho/backup/database.sql"
   ```

4. Copie o conteúdo de `uploads/` do backup para `backend/uploads/`. Preserve uma cópia dos arquivos atuais antes de substituir.
5. Aponte `backend/.env` para o banco recuperado. Execute `npm run build` e inicie o servidor.
6. Confira a quantidade de registros, o login e o acesso aos arquivos.

O backup pode conter hashes de senha, sessões e dados pessoais; mantenha-o com acesso restrito. Para consistência entre SQL e arquivos durante uma exportação, suspenda novos cadastros e uploads. Agendamento, cópia externa, retenção e ensaio completo de restauração são responsabilidades de operação.

## Produção

```powershell
npm run build
npm start
```

Antes de iniciar, configure `NODE_ENV=production`, uma chave própria e `APP_ORIGIN` com a URL HTTPS real. O cookie é Secure em produção. Quando houver um proxy HTTPS confiável, configure `TRUST_PROXY=1`.

O MySQL precisa estar iniciado. Preserve as pastas de uploads e backups fora de diretórios descartáveis de deploy. Configure certificado, proxy, permissões, supervisão do processo e backups na infraestrutura institucional.

A publicação no servidor do Senac **não foi realizada**. Ela depende de acesso ao servidor, domínio e suporte a Node.js. O PDF recomenda ferramentas PHP/PDO/XAMPP; esta implementação conserva a base TypeScript existente. Se o ambiente acadêmico exigir PHP, essa decisão deve ser alinhada antes da entrega.

## Conferência e requisitos

- [Análise dos requisitos e pendências](docs/REQUISITOS.md)
- [Conferências executadas](docs/VALIDACAO.md)

O projeto foi compilado e conferido com MySQL real nos navegadores Edge e Chromium. Esses registros não substituem homologação institucional, auditoria de acessibilidade ou avaliação de carga.

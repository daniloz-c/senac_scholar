# Conferências realizadas

Data local: 27/11/2026. Repositório: SenacScholar, em `faculdade/4a fase/fullstack/recuperacao/SenacScholar`.

## Ambiente

- Windows, Node.js 24.11.0 e npm 11.6.1.
- MySQL Community Server 8.4.13, em 127.0.0.1:3306.
- Microsoft Edge sem interface gráfica, controlado com Playwright instalado fora do repositório.

## Resultados observados

| Conferência | Resultado |
| --- | --- |
| `npm run setup` | Dependências instaladas |
| `npm run db:migrate` | Tabelas preparadas sem apagar registros |
| `npm run db:seed` | Administrador e cadastros iniciais criados |
| `npm run db:demo` | Oito exemplos fictícios publicados |
| `npm run build` | TypeScript compilado e recursos do frontend disponíveis |
| `npm --prefix backend audit --omit=dev` | Zero vulnerabilidades reportadas na execução |
| GET /, /projetos, filtros e /health | HTTP 200 |
| Catálogo e ficha de artigo | Conteúdo exibido no navegador |
| Login pelo formulário | Sessão iniciada e painel acessível |
| Projetos, áreas, instituições, edições, autores, professores e usuários | Páginas administrativas HTTP 200 com sessão autenticada |
| Cadastro de um rascunho pelo formulário | Registro criado |
| Consulta pública direta ao rascunho | HTTP 404, em contexto sem sessão |
| Exclusão administrativa do rascunho temporário | Registro removido |
| Celular 390 × 844 | Sem rolagem horizontal na página inicial |
| Desktop 1440 × 1000 | Capturas da página inicial e catálogo geradas |
| `npm run db:backup` | SQL, uploads e marcador COMPLETE gerados |

Durante a conferência foi corrigido o envio de formulários que chegava com origem `null` no navegador em razão da política de referência. A política passou a `strict-origin-when-cross-origin`, mantendo a validação de origem no servidor.

## Limites

Esta foi uma conferência funcional pontual, não uma suíte automatizada permanente. Não foram executados testes de carga, auditoria formal de acessibilidade, verificação em todos os navegadores, ensaio integral de recuperação do banco ou deploy institucional. A exportação do backup foi conferida; a restauração completa ainda não foi ensaiada.

As capturas de interface estão em [início](imagens/home.png), [catálogo](imagens/catalog.png) e [celular](imagens/mobile.png). Os registros temporários da conferência foram removidos; a carga atual contém oito exemplos publicados.

## Critérios de aceitação (seção 8 do PDF)

Data: 08/12/2026. Ambiente Linux, Node.js 22, MariaDB 10.11 (compatível com o protocolo MySQL) com a carga `db:demo`, Chromium controlado por Playwright. Desktop 1440 × 1000 e celular 390 × 844. O script da conferência ficou fora do repositório.

| Código | Cenário | Resultado observado | Situação |
| --- | --- | --- | --- |
| CA01 | Acessar a página inicial | Identificação Senac Joinville, objetivos, total publicado, áreas e edições exibidos | Aprovado |
| CA02 | Acessar a vitrine | 8 trabalhos publicados listados | Aprovado |
| CA03 | Selecionar uma área | Filtro "Design" mostrou apenas trabalhos dessa área | Aprovado |
| CA04 | Pesquisar pelo título | "design circular" retornou o trabalho correspondente | Aprovado |
| CA05 | Pesquisar pelo nome de um autor | "Ana Martins" retornou os trabalhos dela | Aprovado |
| CA06 | Abrir um trabalho | Autores, professor responsável, instituição, área, resumo e palavras-chave exibidos | Aprovado |
| CA07 | Acessar o painel sem autenticação | `/admin` redirecionou para `/admin/login` | Aprovado |
| CA08 | Cadastrar um trabalho | Trabalho com capa, imagem e PDF salvo e visível na vitrine | Aprovado |
| CA09 | Editar um trabalho | Novo título exibido na ficha pública | Aprovado |
| CA10 | Alterar a situação para rascunho | Ficha pública respondeu 404 e o trabalho saiu da vitrine | Aprovado |
| CA11 | Cadastrar uma nova edição | Edição 2027 disponível no formulário de trabalho | Aprovado |
| CA12 | Acessar pelo smartphone | Sem rolagem horizontal em início, vitrine, ficha, contato e privacidade | Aprovado |

Conferências adicionais na mesma execução:

- Remoção de anexo PDF e da capa pelo formulário: registros removidos e arquivos apagados de `backend/uploads/`.
- Exclusão do trabalho: o material restante também foi apagado do disco.
- `/contato` e `/privacidade` responderam HTTP 200.
- Menu administrativo exibe "Usuários" corretamente.
- Nenhum erro de JavaScript no navegador.

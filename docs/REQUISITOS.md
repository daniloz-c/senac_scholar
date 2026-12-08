# Análise dos requisitos

Referência: `Recuperação.pdf` fornecido pelo solicitante. Seu conteúdo foi tratado como especificação acadêmica, distinguindo sugestões técnicas de instruções do usuário.

## Estado inicial do SenacScholar

O projeto já era uma aplicação TypeScript, Express, EJS e MySQL com modelos acadêmicos e parte dos formulários. Faltavam os recursos visuais referenciados, havia uma dependência de tipos inválida, caminhos dependentes do diretório de execução e ausência de documentação de instalação. Também faltavam operações administrativas e validações.

Foi preservada essa arquitetura e organizada a separação física entre `backend/` e `frontend/`. A instalação de PHP/XAMPP não é necessária para executar essa base; a adequação à infraestrutura acadêmica deve ser confirmada antes da publicação.

## Aderência funcional

| Grupo | Implementação atual | Limite |
| --- | --- | --- |
| RF01–RF07: apresentação | Identificação Senac Joinville, apresentação, objetivos, totais, áreas, destaques e navegação | Aprovação da identidade visual é institucional |
| RF08–RF18: consulta | Catálogo público, busca combinada, filtros, contagem por área e edição, estado vazio e limpeza | Listagem sem paginação; adicionar para coleções maiores |
| RF19–RF26: ficha | Título, autores, responsável, colaboradores, instituição/localização, área/subárea, resumo e palavras-chave | Subárea é texto livre |
| RF27–RF30: materiais | Imagens, vídeo por link, PDF e link externo | Galeria sem modal de ampliação |
| RF31: autenticação | Sessões MySQL, senha com bcrypt, limitação de login e perfis atualizados no backend | Sem recuperação de senha por e-mail |
| RF32–RF35: trabalhos | Criar, editar, excluir e controlar situação | Exclusão apenas pelo administrador |
| RF36: áreas e subáreas | CRUD de áreas e preenchimento de subárea no trabalho | CRUD próprio de subáreas pendente |
| RF37–RF38: pessoas/instituições | CRUD de instituições, autores e professores | Vínculos impedem exclusão de pessoa em uso |
| RF39–RF40: arquivos | Upload real, imagens convertidas em WebP, descrição dos materiais e remoção individual de capa e anexos | — |
| RF41: painel | Totais e situação dos trabalhos, áreas e recentes | Sem relatórios exportáveis |
| RF42–RF47: edições | CRUD, edição ativa, associação e filtro público de histórico | Inicial pública agrega todas; edição ativa não é filtro automático |

## Regras de negócio aplicadas

- Curso e unidade curricular obrigatórios.
- Título, resumo, área, instituição e edição obrigatórios.
- Um a cinco autores, com reutilização entre trabalhos.
- Um professor responsável e até três colaboradores.
- Situações rascunho/publicado/arquivado.
- Somente publicados nas consultas e arquivos públicos.
- Identificadores gerados pelo banco e vínculos relacionais.
- Edição da mostra obrigatória e contagens por área calculadas sobre publicados.
- Imagens, PDFs e links complementares; limites detalhados no README.
- Administração de usuários e cadastros estruturais restrita a administradores.

## Requisitos não funcionais

| Tema | Situação |
| --- | --- |
| Interface e responsividade | CSS próprio, referência de organização do Airbnb, azul/laranja, cartões e filtros; conferência em desktop e celular |
| Segurança | bcrypt, cookie HttpOnly/SameSite, Secure em produção, origem validada nos formulários, consultas parametrizadas, validação de arquivos e erros sem SQL |
| HTTPS | Depende de proxy, domínio e certificado da implantação |
| MySQL | Implementado e executado com MySQL 8.4.13 |
| Desempenho | Imagens até 1.600 px/WebP e lazy loading; paginação, índices adicionais e teste de carga pendentes |
| Acessibilidade | Rótulos, descrição de imagens, foco visível, link de salto e movimento reduzido; auditoria formal pendente |
| Navegadores | Conferência executada no Edge e no Chromium; Firefox e Safari ainda precisam de homologação |
| Backup | Exportação SQL e uploads executada; recuperação documentada, sem ensaio integral de restauração |
| Manutenção | Pastas separadas, scripts, exemplo de ambiente e README |
| Privacidade | Página `/privacidade` explica dados públicos e internos, cookies e direitos; página `/contato` recebe pedidos de correção e remoção (`CONTACT_EMAIL`). Sem analytics de terceiros. A autorização dos participantes e o e-mail oficial ainda precisam ser definidos pela instituição |
| Hospedagem Senac | Não publicada; faltam acesso e definição do ambiente |

## Conclusão

A base atende aos principais fluxos de divulgação e gestão, com MySQL real e interface funcional. **Não deve ser apresentada como cumprimento integral de todos os requisitos.** As diferenças explícitas acima, principalmente subáreas, paginação, ampliação de galeria, autorização dos participantes e implantação, precisam ser tratadas na homologação acadêmica.

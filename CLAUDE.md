# CLAUDE.md — Ricardo Tavares (corretor de imóveis)

> Nome exibido da marca: **Ricardo Tavares** (antes "RT Imóveis"). O prefixo `RT-` dos códigos de imóvel e os identificadores internos `rt-imoveis` (nome do pacote, bancos de teste) foram mantidos de propósito.

> **Documentação viva.** Antes de alterar qualquer código deste repositório, leia este arquivo inteiro.
> Depois de qualquer mudança que afete arquitetura, convenções, endpoints, modelos, variáveis de ambiente,
> scripts ou regras de negócio, **atualize este arquivo (e o README.md) no mesmo commit**.
> Se o código e este documento divergirem, trate como bug: corrija um dos dois.

## O que é

Plataforma imobiliária do corretor Ricardo Tavares (Niterói/Rio de Janeiro):
- **Site público**: home, busca com filtros, detalhe do imóvel, sobre, contato, privacidade.
- **Painel administrativo** (`/admin`): dashboard, CRUD de imóveis e fotos, contatos (leads), categorias, depoimentos.

Monorepo com npm workspaces: `backend/` (Node + Express 5 + MongoDB/Mongoose) e `frontend/` (React 18 + Vite 6 + Tailwind 3.4).
ESM nos dois lados. Node ≥ 20 (desenvolvido em Node 24).

## Comandos

```bash
npm install              # na raiz (instala os dois workspaces)
npm run dev              # backend :4000 + frontend :5173 (proxy /api, /uploads, /sitemap.xml)
npm test                 # testes do backend e do frontend
npm run build            # build do frontend (frontend/dist)
npm start                # backend (em produção com SERVE_FRONTEND=true serve o build)
npm run seed             # dados de demonstração (idempotente; nunca em produção)
npm run seed:admin       # aplica o papel admin ao usuário ADMIN_EMAIL (ou --email=...)
npm run seed:clean-demo -- --yes   # remove SOMENTE dados isDemo e suas fotos
```

## Regras inegociáveis

1. **Segurança no backend.** Toda rota `/api/admin/*` passa por `authenticate` (verifica o ID token Firebase com `checkRevoked`) e `authorize(...PANEL_ROLES)`. A proteção de rotas do frontend (`RequireAdmin`) é só interface.
2. **Sem cadastro público de admin. Sem senhas no MongoDB.** Usuários existem no Firebase Authentication; o papel vem do **custom claim `role`** (fonte da verdade). O model `User` é apenas perfil/espelho.
3. **Credenciais do Firebase Admin só no `backend/.env`.** Tudo que é `VITE_*` é público (vai para o bundle).
4. **Não inventar dados comerciais** (CRECI, redes sociais, textos institucionais). Valores comerciais vêm do `frontend/.env` (`VITE_*`); campo vazio = não exibido.
5. **Seed nunca roda em produção** e só altera bancos cujo nome contenha `dev|test|local|seed` (ou com `--force`). É idempotente e não destrutivo. Tudo que ele cria tem `isDemo: true`.
6. **Nada de integrações fictícias.** Um `STORAGE_DRIVER` sem provider registrado falha no boot; `cloudinary` sem as três credenciais também.
7. **Não executar operações destrutivas** (drop, delete em massa, limpar uploads) sem autorização explícita. Preservar dados reais.
8. **Não relatar testes que não foram executados.**
9. O Firebase SDK **não pode entrar no bundle público**: ele só é importado dentro do módulo lazy `routes/AdminRoutes.jsx` (via `AuthProvider`). O `httpClient` recebe o token por `registerAuthSession`.

## Convenções

- **Idioma:** identificadores em inglês; UI, mensagens da API, comentários e **valores de enum em português** (`venda`, `aluguel`, `disponivel`, `reservado`, `vendido`, `alugado`; leads `novo`, `em_contato`, `concluido`).
- **Arquivos:** camelCase com sufixo (`propertyService.js`, `propertyController.js`, `propertyRoutes.js`); models em PascalCase singular (`Property.js`); componentes React em PascalCase.
- **Resposta da API:** sucesso `{ success: true, data, meta? }`; erro `{ success: false, error: { message, details? } }` (`details` = `[{ field, message }]`). Use `ok/created` de `helpers/response.js` e lance `AppError` (`AppError.notFound(...)`, `.badRequest(msg, details)`, `.conflict`, …). Nunca responda erro manualmente no controller.
- **Express 5**: handlers async propagam rejeições sozinhos — sem `try/catch` repetido nem asyncHandler.
- **Camadas (backend):** `routes` (URL + middlewares de validação) → `controller` (lê `req`, chama service, responde; fino) → `services` (regra de negócio e consultas) → `model`. Validação de entrada com **zod 4** em `validators/` aplicada por `validate({ body, query, params })` (resultado em `req.body`, `req.validatedQuery`, `req.validatedParams`). Mensagens zod em pt (`z.config(z.locales.pt())`).
- **Frontend:** `api/` (um módulo por recurso, usando `httpClient` + `unwrap`/`unwrapPage`) → `hooks/` (estado/efeitos) → `components/` e `pages/`. Lógica pura em `helpers/` (com testes `*.test.js`). Sem biblioteca de estado global; contextos só para auth e feedback (toast/confirm).
- **Estilo:** Tailwind com tokens em variáveis CSS (`src/index.css`, `tailwind.config.js`: `ink`, `brand`, `sand`, `surface`, `line`, `muted`, `success/warning/danger`). Raio 4–8px, sombras discretas, sem gradientes decorativos. Fonte Plus Jakarta Sans.
- **Commits:** em português, no padrão do histórico ("Adicionando …", "Estruturando …").

## Arquitetura do backend (`backend/src`)

| Pasta | Conteúdo |
|---|---|
| `config/` | `env.js` (variáveis + `assertEnv`; em produção exige Firebase, FRONTEND_URL, PUBLIC_API_URL), `database.js`, `firebase.js` (Admin SDK; `null` sem credenciais → rotas admin respondem 503), `storage.js` (limites de upload) |
| `constants/` | `roles.js` (`ROLES`, `PANEL_ROLES`), `propertyEnums.js`, `categoryRules.js` (perfis de campos), `defaultCategories.js` |
| `model/` | `Property`, `Category`, `Lead`, `Testimonial`, `User`, `Counter` |
| `validators/` | schemas zod por recurso + `zod.js` (helpers de query) |
| `middleware/` | `authenticate`, `authorize`, `validate`, `upload` (multer memória), `rateLimit` (em memória), `errorHandler`, `notFound` |
| `services/` | `propertyService` (CRUD admin), `propertyQueryService` (busca pública), `propertyImageService`, `categoryService`, `leadService`, `testimonialService`, `dashboardService`, `userService`, `seoService`, `storage/` |
| `helpers/` | `AppError`, `response`, `slugify`, `escapeRegex`, `pagination`, `imageProcessing` (sharp), `propertySerializer` |
| `controller/` | um por recurso, finos |
| `routes/` | `index.js` monta `/api` (públicas + `/admin` protegido); `seoRoutes.js` (sitemap/robots) |
| `app.js` / `server.js` | `createApp()` (usado nos testes) / boot: env → storage → firebase → mongo → categorias padrão → listen |

### Regras de domínio

- **Código do imóvel** `RT-0001`: gerado por `Counter.next("property")` (`$inc` atômico). Nunca reaproveitado.
- **Slug**: `categoria-finalidade-bairro-cidade-N-quartos-rt-0001`. A busca por slug usa **o código no final** (`codeFromSlug`), então slugs antigos continuam resolvendo depois de edições.
- **Categorias e perfis de campos**: cada `Category` tem `fieldProfile` (`residencial|apartamento|terreno|comercial|rural`). `constants/categoryRules.js` define quais `features`/`details` são permitidos e obrigatórios por perfil; `validateCategoryFields` é aplicado no create/update. O espelho no frontend é `helpers/categoryFields.js` — **altere os dois juntos**. Categorias não são excluídas, só desativadas; o slug não muda ao renomear.
- **Visibilidade pública**: a busca lista apenas `disponivel` e `reservado` (`PUBLIC_SEARCH_STATUSES`). O detalhe de vendido/alugado continua acessível pelo link, com selo e sem formulário de proposta.
- **Endereço**: `fullAddress` e `mainArea` são derivados no `pre("validate")`. Rua e número só aparecem publicamente se `address.showExactAddress` (`propertySerializer`).
- **Leads**: exigem e-mail ou telefone e `consent: true`; honeypot `website` preenchido = descartado silenciosamente; rate limit 5/15min por IP; guardam snapshot de código/título do imóvel.
- **Imagens**: multer (memória; jpg/png/webp; 8 MB; até 20 por envio; máx. 30 por imóvel) → sharp (WebP 1600px + miniatura 640px) → `storageService`. Cada imagem guarda `provider`, `storageKey`, `thumbStorageKey`, `order`, `isCover`. Excluir imóvel remove os arquivos (falha física só vai para o log).
- **Dashboard**: tudo por agregação no MongoDB (`$facet`), timeline de 12 meses com meses vazios preenchidos, fuso `America/Sao_Paulo`.

### Armazenamento (`local` | `cloudinary`)

`services/storage/index.js` escolhe o provider por `STORAGE_DRIVER`. Contrato do provider:
`{ name, save(buffer, { key, contentType }) → { url, storageKey, provider }, remove(storageKey) }`.
O resto da aplicação usa apenas `storageService.saveFile/removeFile` — nunca importe um provider diretamente.

- **`local`** (padrão): grava em `UPLOADS_DIR` (padrão `backend/uploads`), servido em `/uploads`; `url` relativa (o front prefixa `VITE_ASSETS_URL`).
- **`cloudinary`** (`cloudinaryProvider.js`, SDK oficial `cloudinary`): exige `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (checado em `assertEnv` e na criação do provider); `CLOUDINARY_FOLDER` (padrão `rt-imoveis`) é a pasta raiz. A chave `properties/<id>/<uuid>.webp` vira `folder=<FOLDER>/properties/<id>` + `public_id=<uuid>`; o `public_id` **devolvido** pelo Cloudinary é salvo em `storageKey` (funciona em fixed e dynamic folders). `url` é a `secure_url` absoluta. `remove` usa `destroy` com `invalidate`; `"not found"` é tolerado. Credenciais vão por chamada (sem config global do SDK). As imagens continuam sendo processadas pelo sharp antes do envio.
- **Mantenha o provider `local` registrado** enquanto houver imagens antigas: `removeFile` usa o `provider` salvo em cada imagem. Trocar de driver não migra fotos existentes.
- O seed e o `seed:clean-demo` usam o driver ativo (com `cloudinary`, as fotos de demonstração vão para a conta).
- Os testes forçam `STORAGE_DRIVER=local` (`vitest.config.js`); o provider Cloudinary é testado com uploader falso, sem rede.

### Autorização (papéis futuros)

`ROLES` já reserva `corretor`. Para liberar um novo papel no painel: incluí-lo em `PANEL_ROLES` (ou criar rotas com `authorize(ROLES.X)` específicas), ajustar `canAccessPanel` no `AuthProvider` e provisionar o claim. Nunca decidir permissão por e-mail no código.

## Arquitetura do frontend (`frontend/src`)

| Pasta | Conteúdo |
|---|---|
| `config/` | `site.js` (dados comerciais `VITE_*`; `demoMode` = `VITE_DEMO_MODE=true` mostra no rodapé o aviso de site em desenvolvimento com dados fictícios; `developer` = crédito "Desenvolvido por Rafael Tavares", link em `VITE_DEVELOPER_URL`, vazio = `#`), `firebase.js` (`auth` é `null` sem config) |
| `api/` | `httpClient.js` (axios; token via `registerAuthSession`; erros viram `Error` com `status`/`details`), um módulo por recurso |
| `context/` | `AuthContext`/`AuthProvider` (Firebase, claim `role`), `FeedbackContext`/`FeedbackProvider` (`useToast`, `useConfirm`) |
| `hooks/` | `useAsync` (abort/race-safe), `usePageMeta` (SEO), `useSearchFilters` (filtros ↔ URL), `useCatalog`, `useUrlListQuery` (listas admin), `usePropertyForm`, `usePropertyImages`, `usePropertyActions`, `useLeadForm`, … |
| `routes/` | `AppRoutes.jsx` (público + `admin/*` lazy), `AdminRoutes.jsx` (envolve `AuthProvider`), `RequireAdmin.jsx` |
| `pages/public`, `pages/admin` | páginas (lazy) |
| `components/` | `ui/`, `layout/`, `property/`, `search/`, `home/`, `forms/`, `admin/` (inclui `charts/` e `property-form/`) |
| `helpers/` | formatação, rótulos, link do WhatsApp, filtros, conversão do formulário de imóvel (com testes) |

- Filtros da listagem pública vivem na URL (compartilháveis); o backend aplica todos os filtros.
- Gráficos (recharts): paleta validada `#2a78d6` (venda/série única) e `#eb6834` (aluguel) em `components/admin/charts/chartTheme.js`; série única sem legenda; duas séries com legenda; cada gráfico tem alternância para tabela. Não usar cores de status como séries; não usar eixo duplo.
- Bundle: o site público carrega `index` + `react`; `firebase` e `charts` são chunks do painel.

## SEO

- `usePageMeta` define title/description/canonical/OG/robots no cliente.
- Prévias de WhatsApp/Facebook exigem HTML do servidor: com `SERVE_FRONTEND=true`, o Express serve `frontend/dist` e o `seoService` injeta meta tags + JSON-LD (`RealEstateListing`) entre `<!--seo:start-->` e `<!--seo:end-->` do `index.html`. **Não remova esses marcadores.**
- `GET /sitemap.xml` (imóveis disponíveis/reservados) e `GET /robots.txt` (bloqueia `/admin`).
- Se o frontend for hospedado separado (Vercel/Netlify), as prévias sociais só funcionam com rewrite de `/imoveis/*` para o backend.

## Testes

- Backend: Vitest + supertest + mongodb-memory-server; Firebase mockado por token (`admin-token`, `corretor-token`, `user-token`); `UPLOADS_DIR` aponta para pasta temporária. Toda regra nova de negócio ou endpoint deve ganhar teste em `backend/tests/`.
- Frontend: Vitest para `helpers/` (`src/**/*.test.js`).

## Deploy de demonstração (Render)

- Front: Static Site (root `frontend/`, build `npm install && npm run build`, publish `dist`, rewrite `/*` → `/index.html`, `VITE_DEMO_MODE=true`). Back: Web Service (root `backend/`, build `npm install`, start `npm start`, `SERVE_FRONTEND=false`, `STORAGE_DRIVER=cloudinary`). O backend não tem script `build`.
- Enquanto o projeto estiver em desenvolvimento, o banco do Atlas usado no deploy é de **demonstração** e tem nome com `dev`/`seed` (ex.: `rt-imoveis-dev`), para que o seed possa populá-lo **rodando da máquina local** (`NODE_ENV=development`, `MONGODB_URI` do Atlas, `STORAGE_DRIVER=cloudinary`). O seed continua bloqueado com `NODE_ENV=production`. Ao entrar no ar com dados reais: banco novo sem esses termos no nome e `VITE_DEMO_MODE` desligado.

## Pendências conhecidas (informações do cliente)

CRECI, Instagram/redes, foto profissional (a atual é uma selfie), texto definitivo do "Sobre", logo vetorial, revisão jurídica da política de privacidade, domínio de produção, `ADMIN_EMAIL` e credenciais Firebase. Envio de e-mail ao receber lead é evolução futura (hoje os leads ficam no painel).

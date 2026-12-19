# DECISÕES TÉCNICAS (ADR) — Bora Pedir

## ADR-001: Stack 100% Cloudflare (Workers + D1 + R2)
- **Contexto**: Simplificar a operação mantendo hospedagem, banco relacional SQL e armazenamento de imagens em uma única conta Cloudflare com deploy contínuo via GitHub.
- **Decisão**: Usar `@opennextjs/cloudflare` para rodar Next.js 15 App Router no Cloudflare Workers, **Cloudflare D1** (binding `DB`) como banco SQLite e **Cloudflare R2** (binding `UPLOADS`) para fotos e logos servidos via `/api/uploads/[...key]`.
- **Consequência**: Zero dependência de provedores externos, menor latência na borda e configuração reduzida a 2 bindings no painel da Cloudflare.

## ADR-002: Autenticação nativa via Web Crypto API + sessões no D1
- **Contexto**: Sem provedor externo de auth, o runtime Cloudflare Workers oferece `crypto.subtle` nativo de alta performance.
- **Decisão**: Hash de senhas com `PBKDF2-SHA256` (100k iterações + salt único) e sessões opacas com token SHA-256 no D1 e cookie `HttpOnly` (`bp_session`).
- **Consequência**: Nenhuma chave secreta externa necessária; compatível 100% com o runtime edge/workerd.

## ADR-003: Bootstrap idempotente automático no D1 + primeiro Super Admin em `/entrar`
- **Contexto**: Evitar erro 500 caso o banco D1 seja vinculado sem execução manual prévia das migrações via CLI.
- **Decisão**: `ensureDatabaseReady(db)` executa `CREATE TABLE IF NOT EXISTS`, trigger `trg_menu_items_max_limit` e seed inicial (`plans` + `brasa-blend`) uma vez por isolate quando `plans` estiver vazia; `/entrar` permite criar o primeiro `super_admin` somente enquanto não existir nenhum.
- **Consequência**: Experiência pronta para uso assim que o binding `DB` é conectado, sem senhas hardcoded no código público.

## ADR-004: Three.js puro e preços em centavos
- **Decisão**: Motor Three.js isolado em `src/features/visualizador-3d/` com fallback 2D e `ViewerErrorBoundary`; todos os preços persistidos como inteiros em centavos e formatados em `R$` somente na interface.

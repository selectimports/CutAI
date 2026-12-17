# Correções aplicadas (v3 → corrigido)

1. **Sync isolado por aparelho** (`functions/api/sync.js`, `cloud-sync.js`): cada aparelho gera um segredo de 192 bits (`cutai-secret`) e envia em `X-Cutai-Secret`; o servidor deriva um espaço próprio (SHA-256). `list/get/put/del` só enxergam esse espaço. Sem segredo: 401.
2. **Lista do KV sem N+1**: usa metadados do KV, com cursor, e limite de 300 projetos por aparelho.
3. **Transcrição**: binding `TRANSCRIBE_RL` (Rate Limiting do Cloudflare, 12 req/min por IP) + recusa antecipada por `Content-Length`. O `Map` em memória virou só rede de segurança.
4. **`?teste=1` só vale em localhost/127.0.0.1** — `window.__cutaiT` não existe mais em produção.
5. **172 `catch(e){}` vazios** agora registram em `window.__cutaiErrs` (últimos 50) e `console.debug`; também captura `error` e `unhandledrejection`.
6. **Canvas** da prévia e da timeline com `role="img"` + `aria-label`.
7. `tools/versao.sh` atualiza a versão do cache do SW a cada deploy.

## Interface (segunda rodada)
8. **Tela inicial refeita** (CSS consolidado no fim de `styles.css`; 46 regras antigas de `#em` removidas): marca, botão grande "Novo vídeo", "Meus projetos", grade 4×2 de ferramentas com ícones em quadrados arredondados. Rola em vez de cortar o conteúdo; o logo não é mais cortado.
9. **Desktop**: a barra inferior vira trilho lateral de 88 px e a home fica centralizada (720 px máx.).
10. Tocar numa área vazia da home não abre mais a galeria; só o botão "Novo vídeo".
11. Botão de qualidade mostra a resolução real ("540p ▾", "4K ▾") no lugar de "SD".
12. Faixa de legendas vazia mostra uma dica pontilhada em vez de um bloco morto.
13. Áreas de toque de Exportar, resolução e da trilha de ferramentas estendidas para >= 44 px (sem mudar o desenho).
14. Tamanhos de fonte quebrados (10,5/11,5/12,5/13,5 px) colapsados na escala inteira.

Testes do harness `alinhamento`, `consistencia_visual`, `nav_e_reprocessar`, `app_unico`, `contraste`, `folhas`, `layout` e `console` já falham no projeto original (esperam um assistente `#wz` antigo); `acessibilidade`, `abas_editor`, `rota_projetos` e `offline` passam.

## Interface — resto do app (terceira rodada)
15. **Bug da folha inferior**: seletores `:has(.pa[data-p=...])` sem `.on` faziam a folha ficar com 564 px em *todas* as abas, cobrindo metade da prévia. Agora a folha tem ~36 dvh e a prévia aparece inteira acima dela (medido em 390×844, 360×640 e 412×915: 0 px de sobreposição).
16. Folha **Áudio** agora se chama "Áudio" e esconde as abas Cortes/Velocidade.
17. Folha **Mais**: botão "Abrir IA" ocupa a largura toda; botões de ação com a mesma altura.
18. **Sub-barra** de Texto/Legendas: 66 px de altura e botões de 80 px; rótulos de 2 linhas não encostam na borda.
19. **Projetos**: ordenação em chip com seta própria e ações circulares de 44 px; **Configurações** mostra "10,0 GB" em vez de "10245 MB"; estimativa de exportação sem "px" órfão.

## Revisão final (quarta rodada)
20. **Regressão minha corrigida**: o trilho lateral de 88 px da home deixava uma faixa preta no editor desktop. Agora só vale na home.
21. Desktop: a resolução ("540p ▾") fica ao lado de Exportar, não solta perto do logo.
22. Aba **Mais** fica destacada na barra inferior enquanto Configurações está aberta.
23. **Testes**: o assistente `#wz` está inativo (Início e Novo projeto abrem a home; o upload vai direto ao editor), então o harness esperava um passo inexistente. `ir_editor` e `abas()` agora aceitam isso e o `folhas` lê o `aria-label` do ✓. Resultado: `consistencia_visual`, `contraste`, `folhas`, `layout` e `console` voltaram a medir de verdade e passam (17 limites em 9 cenários).
24. `nav_e_reprocessar`, `app_unico` e `alinhamento` dependem do assistente/cortes que ele gerava; ficam **PULADOS** no `ci_por_partes.py` com o motivo impresso, e rodam se chamados pelo nome.

## Ao publicar
- Rode `bash tools/versao.sh` antes do deploy.
- Projetos já gravados na nuvem com o formato antigo (`proj:<id>`) ficam órfãos no KV; o app reenvia os projetos locais no novo formato. Para limpar, apague as chaves `proj:*` sem segundo `:` no painel do KV.
- Confirme que o `wrangler deploy` aceitou o bloco `ratelimits` (wrangler recente).

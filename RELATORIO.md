# CutAI — relatório da reforma (editor profissional)

Estado: suíte `tests/ci_por_partes.py` verde — **176 limites respeitados em 44 cenários**. O que só se confirma em aparelho real está listado em "Confirmar no iPhone".

## O que mudou, por fase
- **Fase 0 — app único**: assistente, editor e Projetos na mesma casca; navegação global (Início · Projetos · Editor · Mais, 56 px); rotas `#/assistente/<etapa>`, `#/editor/<aba>`, `#/projetos`; passo a passo dentro do editor; ✕ com confirmação; "Continuar de onde parei"; transições de 200 ms; barra superior de 56 px.
- **Fase A — tema e componentes**: tema único escuro; tokens `--dk-*` (+ derivados); 0 fundos claros e 0 cores fora dos tokens; `!important` só em `prefers-reduced-motion`.
- **Fase B — estrutura**: cabeçalho ✕ · nome · Desfazer · Refazer · Exportar; "Este trecho | Todas" compacto; barra de contexto com 5 itens (+ "Mais ações"); prévia ≥ 50% com a folha de Legendas aberta.
- **Fase C — timeline**: régua adaptativa com quadros, bolha de tempo, zoom −/+ e pinça, magnetismo 6 px, alças de 44 px, `+` compacto, rótulos fora dos clipes, miniaturas reais.
- **Fase D — legendas**: cor, fonte, B/I/U/Aa, tamanho por palavra, por papel (Principal/Destaque) e por escopo; barra flutuante; seletor de cor (hex, recentes, cores do vídeo); fontes na própria fonte; desfazer granular; Dividir/Juntar/Duplicar explicam a regra de "Todas"; interruptores ✓/—. Dinâmico e clássico leem as mesmas camadas.
- **Fase E — qualidade**: aba Qualidade (Studio Quality, Upscale, Identity Lock); Upscale sobe a exportação para ≥ 1080 px.
- **Fase F — abas e exportação**: Efeitos com valor e ↺ por controle; confirmações do app (sem `confirm()` nativo); exportação com nome do arquivo, progresso, tempo restante, aviso de tela aberta e folha de sucesso (prévia, Salvar, Compartilhar quando suportado).
- **Fase G — desempenho e acessibilidade**: a timeline não é redesenhada quando nada mudou (pausado); linha do tempo como `slider` com teclado; Esc fecha folhas e diálogos; 0 botões/campos/diálogos sem nome acessível; `sw.js` em `cutai-v3`.

## Confirmar no iPhone (não dá para provar no Chromium headless)
1. Fontes reais (o teste usa DejaVu): efeito visual de cada fonte, inclusive no destaque.
2. Exportação no Safari (MediaRecorder), Compartilhar (Web Share com arquivo), 1080×1920 e 4K.
3. Opacidade global da legenda (sobrescrita temporária de `globalAlpha`).
4. Emendas de corte e miniaturas de vídeos HEVC/MOV.
5. Latência com Bluetooth, pinça com dois dedos reais, `env(safe-area-inset-*)` da navegação.
6. Rolagem inercial e 60 fps em CPU real (no headless com CPU 4× mais lenta: 48–61 fps).

## Limites conhecidos
- Prévia sem folha aberta: 48% da largura em 390×844 (as duas barras de baixo ocupam 112 px).
- Prova de exportação por pixels foi feita desenhando o canvas na resolução de exportação (mesma rota de desenho), não decodificando um arquivo exportado, exceto o cenário `exportacao` (duração, áudio e vídeo via ffprobe).
- `app.js` continua um arquivo único (módulos separados não foram feitos); JS morto não foi varrido, só CSS.
- F5 em `#/editor/...` ou `#/assistente/...` volta à importação (o vídeo não persiste); só `#/projetos` restaura.

# KpDesk · DECISIONS

2026-12-21

- Python standard library keeps setup small. Explicit offsets prevent the host timezone from changing results.
- Match exact UTC buckets to prevent stale fallback. Keep coverage separate because even an elevated estimate may use fewer stations.
- Freeze one real row and isolate simulations so the changing feed cannot invalidate interviews.
- Track shared decisions, plans and agent instructions. Ignore PROMPTS.md because session notes may contain private context.

---

## Português (Brasil)

21/12/2026

- A biblioteca padrão simplifica a instalação. O deslocamento explícito evita depender do fuso do computador.
- Usar apenas a janela UTC correspondente evita reaproveitar dados antigos. Uma estimativa elevada também pode ter cobertura parcial.
- Preservar uma linha real e separar simulações mantém a entrevista reproduzível quando o feed muda.
- Versionar decisões, planos e instruções compartilhadas. Ignorar PROMPTS.md porque anotações de sessão podem conter contexto privado.

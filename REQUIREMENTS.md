# KpDesk · REQUIREMENTS

- Convert offset-aware timestamps to UTC. Test the exclusive upper bound and midnight.
- At 5 flag elevated activity. Independently flag 1–7 contributing stations. Preserve Kp zero.
- Missing interval, null Kp or zero stations means insufficient data. Reject duplicate intervals, malformed fields and values outside 0–9 or 0–8 respectively.
- Run `python -m unittest -v` and compare both languages with README. Check the live feed separately.

---

## Português (Brasil)

- Converter horários com fuso para UTC. Testar limite final exclusivo e meia-noite.
- A partir de 5 sinalizar atividade elevada. Sinalizar separadamente de 1 a 7 estações. Preservar Kp zero.
- Intervalo ausente, Kp nulo ou zero estações indicam dados insuficientes. Rejeitar intervalos duplicados, campos inválidos e valores fora de 0–9 e 0–8, respectivamente.
- Executar `python -m unittest -v` e comparar os dois idiomas com o README. Conferir o feed separadamente.

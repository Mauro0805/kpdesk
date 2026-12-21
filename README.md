# KpDesk · README

[Open the interactive demo](https://mauro0805.github.io/kpdesk/) · Select a ticket and switch between EN and PT without leaving the page.

Was geomagnetic activity elevated when GPS failed? Match a ticket timestamp to NOAA/SWPC's estimated planetary Kp. The result provides global context. It cannot establish a local cause.

[Português](#português-brasil) · [Design](DECISIONS.md) · [Acceptance criteria](REQUIREMENTS.md)

### Reproduce three tickets

Use Python 3.11+ from the repository root. No dependencies or API key. All tickets are fictional. Times below use São Paulo's offset on December 17, 2026.

```sh
python kpdesk.py 2026-12-17T15:00-03:00 --file examples/noaa.json
python kpdesk.py 2026-12-17T18:00-03:00 --file examples/simulated.json
python kpdesk.py 2026-12-17T21:00-03:00 --file examples/simulated.json
python -m unittest -v
```

| Local | Data | Interpretation |
|---|---|---|
| 15:00 | NOAA/SWPC extract | Kp 0.33, 6 of 8 stations. Below 5 with partial coverage. |
| 18:00 | Simulated | Kp 5.00, 8 of 8. Elevated activity. |
| 21:00 | Simulated gap | No matching interval. Leave the assessment open. |

### Check the rolling feed

Run `python kpdesk.py 2026-12-17T15:00-03:00` with a recent timestamp. Only the public feed is requested. The ticket time stays local. Use Z for UTC or supply a numeric offset. Add `--lang pt` for Portuguese. A network or schema error exits with code 2. A valid query with no usable reading returns 0.

The [SWPC JSON](https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json) changes over time. We retained one record on 2026-12-21 for 18:00 UTC on Dec 17. We treat time_tag as the start of a three-hour UTC interval, excluding its end. A later extract cannot show what was already published at ticket time.

The [SWPC estimate](https://www.spaceweather.gov/products/planetary-k-index) uses eight stations. Counts describe participation only. We flag [Kp ≥ 5](https://www.spaceweather.gov/noaa-scales-explanation). Check receiver logs and other devices before drawing conclusions.

Unofficial project. Data credit NOAA/SWPC. No affiliation or endorsement. [NWS usage terms](https://www.weather.gov/disclaimer).

---

## Português (Brasil)

[Abrir a demonstração interativa](https://mauro0805.github.io/kpdesk/) · Selecione um chamado e alterne entre EN e PT na mesma página.

Havia atividade geomagnética elevada no horário da falha de GPS? O Kp planetário estimado pela NOAA/SWPC dá contexto global à triagem. Ele não determina a causa local.

### Reproduza os três chamados

Na raiz do repositório, use Python 3.11 ou superior, sem dependências externas nem chave. Os chamados são fictícios e usam o horário de São Paulo em 17/12/2026.

```sh
python kpdesk.py 2026-12-17T15:00-03:00 --file examples/noaa.json --lang pt
python kpdesk.py 2026-12-17T18:00-03:00 --file examples/simulated.json --lang pt
python kpdesk.py 2026-12-17T21:00-03:00 --file examples/simulated.json --lang pt
python -m unittest -v
```

| Hora local | Dados | Interpretação |
|---|---|---|
| 15h | Recorte NOAA/SWPC | `Kp: 0,33 \| Estações: 6 de 8`. Abaixo de 5, com cobertura parcial. |
| 18h | Simulação | Kp 5,00 com 8 de 8. Atividade elevada. |
| 21h | Lacuna simulada | Sem leitura correspondente. Avaliação em aberto. |

### Consulte o feed atualizado

Use `python kpdesk.py 2026-12-17T15:00-03:00 --lang pt` trocando a data por uma recente. O horário fica no computador. Informe o deslocamento numérico ou Z para UTC. Erros de rede ou formato retornam código 2. Consultas válidas retornam 0 mesmo sem leitura.

O [JSON da NOAA](https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json) muda com o tempo. Em 21/12/2026 preservamos a linha de 17/12 às 18h UTC. Consideramos time_tag o início da janela de três horas em UTC, excluindo o fim. O recorte posterior não informa o que já estava publicado na hora do chamado.

A [estimativa do SWPC](https://www.spaceweather.gov/products/planetary-k-index) usa oito estações. A contagem indica participação. Sinalizamos [Kp ≥ 5](https://www.spaceweather.gov/noaa-scales-explanation). Confira registros do receptor e outros aparelhos antes de concluir a investigação.

Projeto não oficial, sem vínculo ou endosso. Dados da NOAA/SWPC. [Termos do NWS](https://www.weather.gov/disclaimer).

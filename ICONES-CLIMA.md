# Ícones e ilustrações de clima

Nota técnica sobre a arte do cartão de clima: o que este projeto usa, e qual é a
alternativa pronta para quem for construir outra aplicação de previsão do tempo.

## O que este projeto usa

Uma ilustração desenhada dentro do próprio projeto, em
[`src/components/IlustracaoClima.tsx`](src/components/IlustracaoClima.tsx):
lua com gradiente radial e crateras em sombra baixa, três camadas de nuvem com
desfoque decrescente e uma máscara que dissolve a arte na direção do texto.

A cena troca conforme a condição devolvida pela API — céu limpo, nublado,
nevoeiro, chuva, neve e tempestade.

Foi feita internamente por dois motivos: não depender de arte de terceiros
(nenhuma licença externa envolvida) e casar com a direção visual escura e
volumétrica da interface.

## Alternativa pronta: Meteocons

Para outra aplicação de clima, a opção mais completa é o
[Meteocons](https://github.com/basmilius/meteocons), de Bas Milius:

- **447 ícones**, em 4 estilos: `fill`, `flat`, `line` e `monochrome`
- **Licença MIT** — uso livre, inclusive comercial
- **SVG animado** de fábrica, mais versão Lottie
- variantes **dia e noite** para as condições que fazem sentido

### Atenção: os SVGs não estão no repositório do GitHub

Este é o detalhe que faz perder tempo. O repositório é público, mas contém
apenas 3 arquivos `.svg`, e os três são favicon do próprio projeto. Os ícones
vivem lá como **JSON de animação**, em `animations/configs/`, e os SVGs são
gerados no momento da publicação.

Ou seja: buscar em `raw.githubusercontent.com` devolve **404**. Os arquivos só
existem no pacote publicado no npm — 1.903 arquivos, servidos pelo jsdelivr.

### Como baixar sem instalar dependência

```bash
mkdir -p public/clima
curl -o public/clima/partly-cloudy-night.svg \
  https://cdn.jsdelivr.net/npm/@meteocons/svg/fill/partly-cloudy-night.svg
```

Trocar `fill` por `flat`, `line` ou `monochrome` para os outros estilos.
Cada arquivo tem cerca de 2 KB.

Se preferir instalar: `npm i @meteocons/svg`.

### Mapeamento das condições

Os nomes abaixo foram conferidos no pacote publicado. A coluna da esquerda usa a
tradução do código WMO feita em
[`src/lib/integracoes.ts`](src/lib/integracoes.ts).

| Condição (código WMO) | Arquivo de dia | Arquivo de noite |
| --- | --- | --- |
| Céu limpo (0) | `clear-day.svg` | `clear-night.svg` |
| Parcialmente nublado (1–3) | `partly-cloudy-day.svg` | `partly-cloudy-night.svg` |
| Nevoeiro (45, 48) | `fog-day.svg` | `fog-night.svg` |
| Chuva (51–67) | `rain.svg` | `rain.svg` |
| Neve (71–77, 85–86) | `snow.svg` | `snow.svg` |
| Pancadas de chuva (80–82) | `extreme-rain.svg` | `extreme-rain.svg` |
| Tempestade (95–99) | `thunderstorms-day.svg` | `thunderstorms-night.svg` |
| Indefinido | `cloudy.svg` | `cloudy.svg` |

### Para usar as variantes de dia e noite

A Open-Meteo já devolve essa informação: basta acrescentar `is_day` aos campos
de `current` na URL da requisição.

```
&current=temperature_2m,weather_code,is_day
```

O retorno é `1` para dia e `0` para noite. Sem esse campo, escolha uma das duas
famílias e mantenha a coerência — um ícone de lua às duas da tarde entrega que a
condição não está sendo lida de verdade.

### Se adotar o Meteocons

A licença MIT exige manter o aviso de copyright. Na prática: copiar o arquivo
`LICENSE` do repositório do Meteocons para junto dos ícones (por exemplo em
`public/clima/LICENSE-meteocons.txt`) e creditar a origem no README.

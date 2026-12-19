# Pinheiro Machado: Último Trem

RPG de sobrevivência zumbi em mundo aberto, ambientado em Pinheiro Machado/RS.
Conserte o trem do pátio férreo e fuja da cidade. Jogo em um único arquivo HTML, sem dependências,
com servidor Node opcional para **multijogador (até 4 por sala)**, **ranking global** e **saves**.

## Como rodar

```bash
npm start        # gera o jogo e abre em http://localhost:3000
npm test         # roda os testes automáticos (verificações automáticas)
```

Para jogar com amigos na mesma rede Wi-Fi, abra `http://IP-DO-COMPUTADOR:3000` em cada aparelho
e use **Multijogador** com o mesmo código de sala. Quem entra primeiro é o anfitrião.

## Estrutura

| Pasta/arquivo | O que é |
|---|---|
| `src/style.css` | estilos |
| `src/index.template.html` | página (recebe CSS e JS no build) |
| `src/js/00-core … 09-entradas.js` | código do jogo em módulos, na ordem de carregamento |
| `build.js` | junta tudo em `public/index.html` (arquivo único, pronto para publicar) |
| `server.js` | servidor sem dependências: arquivos, saves, ranking, WebSocket do multijogador |
| `tests/run.js` | testes: menus, guia, combate, economia, pets, loja, ranking e servidor |

Ordem dos módulos: `audio` → `dados` → `desenho` → `mundo` → `logica` → `multijogador` → `render` → `interface` → `entradas`.
Para mudar o jogo, edite `src/` e rode `npm run build` (o `npm start` já faz isso).

## Ranking que não zera (Upstash Redis)

O disco do Render grátis é temporário, então o ranking fica num Redis externo e gratuito:

1. Crie uma conta em https://upstash.com e um banco **Redis** (região mais próxima).
2. Na aba **REST API** do banco, copie `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`.
3. No Render, em **Environment**, adicione as duas variáveis e faça um novo deploy.
4. Confira em `/health`: deve responder `ok redis`. Sem as variáveis responde `ok arquivo` (ranking local, que zera ao reiniciar).

Há dois rankings: **Linhagem** (soma de todas as gerações da família) e **Individual** (cada personagem). O histórico completo (até 5.000 de cada) fica guardado; o jogo mostra só o Top 10.

## Modo de teste (God Mode)

É secreto: no título (ou em Configurações > Sobre), toque 7 vezes na versão e digite o código. O código é validado pelo servidor e definido por você na variável `GOD_CODE` (qualquer frase). Sem a variável, o modo de teste fica desligado. Partidas que usam o modo de teste não entram no ranking.

## Versões

Fase atual: **Alfa 0.2.0**. Escala: Pré-alfa → Alfa → Beta → Pré-lançamento → 1.0.
A versão fica em `src/js/00-core.js` (`VER`) e no `package.json`. As notas ficam em `NEWS` (`src/js/08-interface.js`).

## Hospedar online

- **Render** (grátis): crie um serviço Web a partir do repositório; o `render.yaml` já configura tudo.
- **Railway / Fly.io / qualquer VPS**: use o `Dockerfile` (porta definida por `PORT`).
- Em hospedagem pública o multijogador e o ranking global funcionam automaticamente (mesmo endereço do jogo).

## Balanceamento (resumo dos números)

- Fome cai 1,7/h, sede 2,3/h, energia 1,0/h; água +40, comida +35.
- Busca gasta 5 de energia e rende 2 a 3 rolagens; itens que você precisa (peças, diesel, bateria, água, comida) saem mais quando faltam.
- Luta comum com a arma inicial custa ~11% de vida e tem ~13% de chance de infecção.
- Trem: diagnóstico, 4 peças, 150 L de diesel, bateria, suprimentos e 3 trechos de trilho.

Os testes em `tests/run.js` garantem esses limites; se mudar os números, rode `npm test`.

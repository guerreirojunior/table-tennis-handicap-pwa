# Tenis de Mesa Greenlife

PWA simples para a confraternização de tênis de mesa. O objetivo é equilibrar partidas recreativas quando há diferença de nível entre os jogadores.

## Como usar

1. Abra `index.html` em um navegador (ou sirva a pasta com um servidor local).
2. Informe os nomes e o nível de diferença.
3. Toque em **Sugerir** para receber handicaps recomendados (ou escolha manualmente).
4. Defina pontos/vantagem inicial e toque em **Começar partida**.
5. Use o placar durante o jogo — as regras ficam visíveis na tela.

## Rodar localmente (recomendado para PWA)

Como service workers exigem `http(s)`, sirva a pasta:

```bash
cd /Users/guerreirojunior/table-tennis-handicap-pwa
python3 -m http.server 8080
```

Depois abra: http://localhost:8080

No celular (na mesma rede), use o IP do seu computador, ex.: `http://SEU-IP:8080`.

## Instalar no celular

- **Android/Chrome:** abra o site e toque em "Instalar" (ou menu ⋮ → "Instalar app").
- **iPhone/Safari:** abra o site, toque em Compartilhar → "Adicionar à Tela de Início".

## Handicaps disponíveis

- Sem smash (jogador forte)
- Mão não dominante (jogador forte)
- Só toque/devolução, sem ataque (jogador forte)
- Saque simples, sem efeito (jogador forte)
- Sem ataque de backhand (jogador forte)
- Apenas 1 tentativa de saque (jogador forte)
- Alvo na metade de trás da mesa (jogador forte)
- Dois quiques = ponto bônus para o jogador mais fraco
- Bônus de rally (>5 trocas) para o jogador mais fraco
- Jogo de controle / ritmo leve (jogador forte)
- Vantagem inicial de pontos no placar

## Estrutura

- `index.html` — interface
- `styles.css` — estilos
- `app.js` — lógica e persistência (localStorage)
- `manifest.webmanifest` — manifesto PWA
- `sw.js` — service worker (cache offline)
- `icon.svg` — ícone

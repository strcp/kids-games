# kids-games

## Publicação
Adicione `games/<nome>/index.html` e recursos com caminhos relativos. Opcionalmente, `game.json` com `title` e `description`, e `cover.png`, `cover.webp`, `cover.jpg` ou `cover.svg`. Execute `python3 scripts/build_catalog.py` para gerar o catálogo local e `python3 -m http.server 8000` para testar. Em Settings > Pages, selecione GitHub Actions. Cada push em main publica o portal. Não publique dados pessoais ou recursos sem licença.

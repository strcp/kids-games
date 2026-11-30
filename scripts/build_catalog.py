import json
from pathlib import Path
from urllib.parse import quote
root = Path(__file__).resolve().parents[1]
games = []
for folder in sorted((root / 'games').iterdir()):
    if not folder.is_dir() or not (folder / 'index.html').is_file():
        continue
    metadata = folder / 'game.json'
    data = json.loads(metadata.read_text(encoding='utf-8')) if metadata.exists() else {}
    base = 'games/' + quote(folder.name) + '/'
    game = {'title': data.get('title', folder.name.replace('-', ' ').title()), 'description': data.get('description', ''), 'url': base}
    for name in ('cover.webp', 'cover.png', 'cover.jpg', 'cover.svg'):
        if (folder / name).is_file():
            game['cover'] = base + name
            break
    games.append(game)
(root / 'games.json').write_text(json.dumps(games, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

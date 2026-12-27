"""Bundle the local WordLink site into one offline HTML file."""
from base64 import b64encode
from pathlib import Path
import re

root = Path(__file__).resolve().parent


def read(name):
    return (root / name).read_text(encoding="utf-8")


def embed(match):
    name = match[0]
    mime = "font/woff2" if name.endswith(".woff2") else "image/webp"
    return f"data:{mime};base64," + b64encode((root / name).read_bytes()).decode()


html = read("index.html").replace('<link rel="stylesheet" href="style.css">',
                                 '<style>\n' + read("style.css") + '\n</style>')
html = re.sub(r'[\w/-]+\.(?:woff2|webp)', embed, html)
scripts = re.compile(r'  <script src="([^"]+)" defer></script>\n')
code = "\n".join(read(name) for name in scripts.findall(html))
html = scripts.sub("", html).replace("</body>", "<script>\n" + code + "\n</script>\n</body>")
(root / "WordLink.html").write_text(html, encoding="utf-8")

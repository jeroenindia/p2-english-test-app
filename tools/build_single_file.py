"""
build_single_file.py
Bundles index.html + css + js into ONE self-contained HTML file
(dist/p2-english-test.html), handy for sharing or opening offline.

Usage:  python3 tools/build_single_file.py
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
html = (ROOT / "index.html").read_text(encoding="utf-8")

# Inline the stylesheet.
html = re.sub(
    r'<link rel="stylesheet" href="([^"]+)">',
    lambda m: "<style>\n" + (ROOT / m.group(1)).read_text(encoding="utf-8") + "\n</style>",
    html,
)

# Inline every script.
html = re.sub(
    r'<script src="([^"]+)"></script>',
    lambda m: "<script>\n" + (ROOT / m.group(1)).read_text(encoding="utf-8") + "\n</script>",
    html,
)

out = ROOT / "dist" / "p2-english-test.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"Wrote {out} ({len(html) // 1024} KB)")

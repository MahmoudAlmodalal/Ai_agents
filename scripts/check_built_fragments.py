"""Check local fragment links whose destination has a built HTML document."""

from argparse import ArgumentParser
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit


class BuiltPage(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.targets = set()
        self.links = set()
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.targets.add(attrs["id"])
        if tag == "a":
            if attrs.get("name"):
                self.targets.add(attrs["name"])
            if attrs.get("href"):
                self.links.add(attrs["href"])


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("root", nargs="?", type=Path, default=Path(".next/server/app"))
    root = parser.parse_args().root
    pages = {}
    for file in root.rglob("*.html"):
        route = "/" + file.relative_to(root).with_suffix("").as_posix()
        if route == "/index":
            route = "/"
        pages[route] = BuiltPage(file)
    if not pages:
        parser.error(f"no built HTML in {root}; run npm run build first")

    checks = set()
    missing = set()
    for source, page in pages.items():
        for href in page.links:
            url = urlsplit(urljoin(source, href))
            if url.scheme or url.netloc or not url.fragment:
                continue
            target = unquote(url.path).rstrip("/") or "/"
            anchor = unquote(url.fragment.split(":~:", 1)[0])
            if not anchor or target not in pages:
                continue
            check = (source, target, anchor)
            checks.add(check)
            if anchor not in pages[target].targets:
                missing.add(check)

    for source, target, anchor in sorted(missing):
        print(f"{source} -> {target}#{anchor}: missing target")
    print(f"Checked {len(checks)} local fragment links across {len(pages)} built HTML pages; {len(missing)} missing.")
    return 1 if missing else 0


if __name__ == "__main__":
    raise SystemExit(main())

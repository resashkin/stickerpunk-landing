import json
import os
from pathlib import Path
import subprocess
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from xml.etree import ElementTree

host = Path("CNAME").read_text().strip()
base = f"https://{host}/"
key = "09339791f8e2444bbfc654632605a76e"
changed = subprocess.check_output(
    ["git", "diff", "--name-only", "--no-renames", os.environ["BEFORE"], "HEAD"],
    text=True,
).splitlines()
pages = {base + name.removesuffix("index.html"): Path(name)
         for name in changed if Path(name).name == "index.html"}
if not pages:
    raise SystemExit("No changed pages")

sitemap = {loc.text for loc in ElementTree.parse("sitemap.xml").iterfind(".//{*}loc")}
for url, path in pages.items():
    if path.exists() != (url in sitemap):
        raise SystemExit(f"Check sitemap entry for {url}")


def published(url, path):
    try:
        with urlopen(url, timeout=15) as response:
            return path.exists() and response.read() == path.read_bytes()
    except HTTPError as error:
        if error.code != 404:
            raise
        return not path.exists()


# GitHub Pages deploys independently of this workflow.
pending = {**pages, base + key + ".txt": Path(key + ".txt")}
for attempt in range(30):
    pending = {url: path for url, path in pending.items() if not published(url, path)}
    if not pending:
        break
    time.sleep(10)
else:
    raise SystemExit(f"Publication not confirmed: {list(pending)}")

payload = {"host": host, "key": key, "urlList": sorted(pages)}
request = Request("https://api.indexnow.org/indexnow", data=json.dumps(payload).encode(),
                  headers={"Content-Type": "application/json; charset=utf-8"})
with urlopen(request, timeout=30) as response:
    print(f"IndexNow HTTP {response.status}: {sorted(pages)}")
    if response.status not in (200, 202):
        raise SystemExit("Unexpected IndexNow response")

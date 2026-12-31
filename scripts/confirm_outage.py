"""Decides whether this GitHub runner can be trusted to check the sites.

Some GitHub runners cannot connect to our hosting at all (HTTP 0 on every site) while
everybody else can, and Upptime recorded those runs as outages. Before each check, any
site this runner cannot connect to is requested from three independent locations
(Globalping). If they all answer there, the problem is the runner: the check is skipped
and the next one, 5 minutes later, runs on another machine. If they do not, or Globalping
is not available, Upptime runs as usual and records the outage.

An HTTP error (500, 503...) is an answer: it is never skipped.
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit

API = "https://api.globalping.io/v1/measurements"
LOCATIONS = ("ES", "DE", "FR")


def request(url, payload=None, timeout=10):
    headers = {"User-Agent": "status-check", "Content-Type": "application/json"}
    data = json.dumps(payload).encode() if payload else None
    with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=headers), timeout=timeout) as response:
        return response.read()


def connects(url):
    """This runner gets any HTTP answer from the site."""
    for _ in range(2):
        try:
            request(url)
            return True
        except urllib.error.HTTPError:
            return True
        except OSError:
            time.sleep(1)
    return False


def works_elsewhere(url):
    """At least two of the three independent locations get a correct answer."""
    parts = urlsplit(url)
    try:
        created = json.loads(request(API, {
            "type": "http", "target": parts.hostname,
            "locations": [{"country": country} for country in LOCATIONS],
            "measurementOptions": {"protocol": "HTTPS", "request": {"path": parts.path or "/", "method": "GET"}},
        }))
        for _ in range(15):
            time.sleep(2)
            result = json.loads(request(f"{API}/{created['id']}"))
            if result["status"] != "in-progress":
                break
        codes = [item["result"].get("statusCode") for item in result["results"]]
    except (OSError, ValueError, KeyError) as error:
        print(f"{url}: no second opinion ({type(error).__name__})")
        return False
    print(f"{url}: from {', '.join(LOCATIONS)} -> {codes}")
    return sum(200 <= (code or 0) < 400 for code in codes) >= 2


def main():
    with open(".upptimerc.yml", encoding="utf-8") as config:
        sites = re.findall(r"^    url: (https://\S+)", config.read(), re.M)
    if not sites:
        sys.exit("No sites found in .upptimerc.yml")
    with ThreadPoolExecutor(8) as pool:
        unreachable = [url for url, ok in zip(sites, pool.map(connects, sites)) if not ok]
        skip = bool(unreachable) and all(pool.map(works_elsewhere, unreachable))
    print(f"Sites: {len(sites)}. Not reachable from this runner: {len(unreachable)}. Skip this check: {skip}")
    if skip:
        print("::warning::This GitHub runner cannot reach sites that work from elsewhere; check skipped")
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
            output.write(f"skip={str(skip).lower()}\n")
    return skip


if __name__ == "__main__":
    main()

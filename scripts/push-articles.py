#!/usr/bin/env python3
"""Push the article drafts in content/articles/ to the store, through the project's Shopify CLI.

  python3 scripts/push-articles.py backup            # save the store's current articles to content/articles-before-push/
  python3 scripts/push-articles.py push [handle...]  # English body + SEO description, then the French translations
  python3 scripts/push-articles.py check [handle...] # compare what the store holds with the drafts

Each draft folder holds en.html, fr.html and meta.json (id, en/fr_meta_description, optional cover_image.alt_en).
Only the body, the SEO description and (where meta.json says so) the cover photo's alt text change; titles,
handles, dates and the cover photo itself are left as they are. Needs `bin/shopify store auth` with
read/write_content and read/write_translations.
"""
import json, os, re, subprocess, sys, tempfile

STORE = "rideau-zebra.myshopify.com"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DRAFTS = os.path.join(ROOT, "content", "articles")
BACKUP = os.path.join(ROOT, "content", "articles-before-push")


def gql(query, variables=None, mutation=False):
    with tempfile.TemporaryDirectory() as tmp:
        qf, vf, of = (os.path.join(tmp, n) for n in ("q.graphql", "v.json", "out.json"))
        open(qf, "w").write(query)
        cmd = [os.path.join(ROOT, "bin", "shopify"), "store", "execute", "-s", STORE, "-j", "--query-file", qf, "--output-file", of]
        if variables is not None:
            json.dump(variables, open(vf, "w"), ensure_ascii=False)
            cmd += ["--variable-file", vf]
        if mutation:
            cmd.append("--allow-mutations")
        r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
        if r.returncode != 0 or not os.path.exists(of):
            raise SystemExit(f"CLI failed ({r.returncode}):\n{r.stdout[-2000:]}\n{r.stderr[-2000:]}")
        return json.load(open(of))


def drafts(handles):
    for h in handles or sorted(os.listdir(DRAFTS)):
        d = os.path.join(DRAFTS, h)
        yield h, json.load(open(os.path.join(d, "meta.json"))), open(os.path.join(d, "en.html"), encoding="utf-8").read().strip(), open(os.path.join(d, "fr.html"), encoding="utf-8").read().strip()


READ = """query($id: ID!) {
  article(id: $id) { id handle title body summary image { url altText }
    metafields(namespace: "global", first: 10) { nodes { id key type value } } }
  translatableResource(resourceId: $id) { translatableContent { key digest } translations(locale: "fr") { key value outdated } }
}"""


def read(aid):
    return gql(READ, {"id": aid})


def backup(handles):
    os.makedirs(BACKUP, exist_ok=True)
    for h, meta, _, _ in drafts(handles):
        path = os.path.join(BACKUP, f"{h}.json")
        if os.path.exists(path):
            print("kept existing backup", h)
            continue
        json.dump(read(meta["id"]), open(path, "w"), ensure_ascii=False, indent=2)
        print("saved", h)


def register(resource_id, key, value, digests):
    res = gql("""mutation($id: ID!, $t: [TranslationInput!]!) { translationsRegister(resourceId: $id, translations: $t) {
        userErrors { field message } translations { key locale } } }""",
              {"id": resource_id, "t": [{"key": key, "locale": "fr", "value": value, "translatableContentDigest": digests[key]}]}, mutation=True)
    errs = res["translationsRegister"]["userErrors"]
    if errs:
        raise SystemExit(f"translation {key} on {resource_id}: {errs}")


def push(handles):
    for h, meta, en, fr in drafts(handles):
        if not os.path.exists(os.path.join(BACKUP, f"{h}.json")):
            raise SystemExit(f"no backup for {h}; run backup first")
        article = {"body": en, "metafields": [{"namespace": "global", "key": "description_tag", "type": "single_line_text_field", "value": meta["en_meta_description"]}]}
        cover = meta.get("cover_image")
        if cover:
            article["image"] = {"altText": cover["alt_en"]}
        res = gql("""mutation($id: ID!, $a: ArticleUpdateInput!) { articleUpdate(id: $id, article: $a) {
            userErrors { field message } article { id } } }""", {"id": meta["id"], "a": article}, mutation=True)
        errs = res["articleUpdate"]["userErrors"]
        if errs:
            raise SystemExit(f"{h}: {errs}")

        now = read(meta["id"])
        digests = {c["key"]: c["digest"] for c in now["translatableResource"]["translatableContent"]}
        register(meta["id"], "body_html", fr, digests)
        # The SEO description (global.description_tag) is translated on the article itself, as meta_description.
        register(meta["id"], "meta_description", meta["fr_meta_description"], digests)
        print("pushed", h)


def same(a, b):
    """Shopify reflows whitespace between tags on save (a line break after <li>); that does not change the page."""
    squash = lambda h: re.sub(r">\s+<", "><", (h or "").strip())
    return squash(a) == squash(b)


def check(handles):
    bad = 0
    for h, meta, en, fr in drafts(handles):
        now = read(meta["id"])
        a = now["article"]
        tr = {t["key"]: t for t in now["translatableResource"]["translations"]}
        mf = {m["key"]: m for m in a["metafields"]["nodes"]}
        problems = []
        if not same(a["body"], en):
            problems.append("en body differs")
        if not same(tr.get("body_html", {}).get("value"), fr):
            problems.append("fr body differs")
        if tr.get("body_html", {}).get("outdated"):
            problems.append("fr body outdated")
        if mf.get("description_tag", {}).get("value") != meta["en_meta_description"]:
            problems.append("en description differs")
        if tr.get("meta_description", {}).get("value") != meta["fr_meta_description"]:
            problems.append("fr description differs")
        if meta.get("cover_image") and (a["image"] or {}).get("altText") != meta["cover_image"]["alt_en"]:
            problems.append("cover alt differs")
        bad += bool(problems)
        print(("OK  " if not problems else "BAD ") + h + (": " + ", ".join(problems) if problems else ""))
    if bad:
        raise SystemExit(f"{bad} article(s) differ")


if __name__ == "__main__":
    cmd, handles = sys.argv[1], sys.argv[2:]
    {"backup": backup, "push": push, "check": check}[cmd](handles)

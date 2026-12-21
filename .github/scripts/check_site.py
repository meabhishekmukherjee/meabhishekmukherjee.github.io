"""Pre-push check for meabhishekmukherjee.github.io.

Run it on the whole site folder before every push. It stops the push (exit code 1) when something would
break the site, leak something confidential, or make the repo heavy. GitHub runs the same check before
publishing, so a failing push is never published.

Usage:
  python3 check_site.py <site folder> [--blocklist names.txt]

--blocklist is a private text file, one word or phrase per line (customer names, internal product names).
Keep it OUTSIDE the site folder: the repo is public. Needs: pip install pyyaml
"""
import os, re, sys
import yaml

# ---- Limits (be strict: the site should stay tiny) ----
MAX_REPO_MB = 25          # whole site folder, excluding .git
WARN_REPO_MB = 10
MAX_IMAGE_KB = 300        # covers 1000x400; SVG or WebP preferred
MAX_PDF_KB = 1024         # the resume
MAX_OTHER_KB = 200        # any other single file (pages, css, js, data)
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".avif", ".ico"}
BANNED_EXT = {".mp4", ".mov", ".webm", ".avi", ".mkv", ".m4v", ".mp3", ".wav",
              ".zip", ".rar", ".7z", ".tar", ".gz",
              ".docx", ".doc", ".pptx", ".ppt", ".xlsx", ".xls", ".csv",
              ".psd", ".fig", ".sketch", ".ai", ".key", ".env", ".pem"}
TEXT_EXT = {".md", ".html", ".yml", ".yaml", ".css", ".js", ".txt", ".svg", ".json", ".xml"}

# ---- Confidentiality patterns that apply to everyone (the blocklist adds names) ----
ALWAYS_BLOCKED = [
    (r"\bCompass Requirements\b", "internal product name; the public name is Requirement 360"),
    (r"\bARR\b|\bNRR\b", "revenue metric; share percentages, not revenue figures"),
    (r"(?:\$|USD|INR|₹|€|£)\s?\d", "money amount; no revenue, pricing or deal values"),
    (r"\b\d+(?:\.\d+)?\s?(?:crore|lakh|million|billion)\b", "money-sized figure; check it isn't revenue"),
    (r"Leader[- ]quadrant", "wrong Forrester wording; use 'a Leader in The Forrester Wave™'"),
    (r"(?:\+91[\s-]?)?\b[6-9]\d{9}\b", "phone number"),
]
PLACEHOLDERS = [r"\bSample text\b", r"\bTODO\b", r"\bTBD\b", r"\blorem ipsum\b", r'href="#book"',
                r'href="#resume"', r"\bplaceholder\b(?!=)", r"\bXX+\b"]
SKIP_DIRS = {".git", "_site", ".jekyll-cache", "node_modules", ".github"}
FM = re.compile(r"^---\s*\n(.*?)\n---\s*\n?(.*)$", re.S)

errors, warnings, passes = [], [], []


def err(msg): errors.append(msg)
def warn(msg): warnings.append(msg)
def ok(msg): passes.append(msg)


def walk(root):
    for d, dirs, files in os.walk(root):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
        for f in files:
            yield os.path.join(d, f)


def front_matter(path):
    text = open(path, encoding="utf-8").read()
    m = FM.match(text)
    if not m:
        return None, text
    try:
        return (yaml.safe_load(m.group(1)) or {}), m.group(2)
    except yaml.YAMLError as e:
        err(f"{path}: front matter is not valid YAML ({str(e).splitlines()[0]})")
        return None, text


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        print(__doc__); sys.exit(2)
    root = os.path.abspath(args[0])
    blocklist = []
    if "--blocklist" in sys.argv:
        bl = sys.argv[sys.argv.index("--blocklist") + 1]
        if os.path.abspath(bl).startswith(root + os.sep):
            err("The blocklist file is inside the site folder. Move it out: the repo is public.")
        blocklist = [l.strip() for l in open(bl, encoding="utf-8") if l.strip() and not l.startswith("#")]
        args = [a for a in args if os.path.abspath(a) != os.path.abspath(bl)]

    # ---- 1. Config ----
    cfg_path = os.path.join(root, "_config.yml")
    if not os.path.exists(cfg_path):
        err("_config.yml is missing: this is not the site folder."); return report()
    cfg = yaml.safe_load(open(cfg_path, encoding="utf-8")) or {}
    for key in ("title", "email", "repo_url"):
        if not cfg.get(key):
            err(f"_config.yml: '{key}' is empty")
    b = cfg.get("booking_url", "")
    if b and not str(b).startswith("https://"):
        err("_config.yml: booking_url must be a full https:// link")
    for key in ("photo", "resume_pdf"):
        v = cfg.get(key, "")
        if v and str(v).startswith("/") and not os.path.exists(os.path.join(root, str(v).lstrip("/"))):
            err(f"_config.yml: {key} points to {v}, which isn't in the repo")
    ok("_config.yml has the settings the site needs")

    # ---- 2. Files: sizes and types ----
    total = 0
    for p in walk(root):
        rel = os.path.relpath(p, root)
        size = os.path.getsize(p); total += size
        ext = os.path.splitext(p)[1].lower()
        kb = size / 1024
        if ext in BANNED_EXT:
            err(f"{rel}: {ext} files don't belong in the repo (videos go on YouTube or Drive; documents stay private)")
        elif ext in IMAGE_EXT and kb > MAX_IMAGE_KB:
            err(f"{rel}: image is {kb:.0f} KB, over {MAX_IMAGE_KB} KB. Export at 1000x400 as WebP or SVG.")
        elif ext == ".pdf" and kb > MAX_PDF_KB:
            err(f"{rel}: PDF is {kb:.0f} KB, over {MAX_PDF_KB} KB. Re-export it smaller.")
        elif ext not in IMAGE_EXT and ext != ".pdf" and kb > MAX_OTHER_KB:
            err(f"{rel}: {kb:.0f} KB is unusually large for a {ext or 'plain'} file")
    mb = total / 1024 / 1024
    if mb > MAX_REPO_MB:
        err(f"Site folder is {mb:.1f} MB, over the {MAX_REPO_MB} MB budget")
    elif mb > WARN_REPO_MB:
        warn(f"Site folder is {mb:.1f} MB; the budget is {MAX_REPO_MB} MB")
    ok(f"Size: {mb*1024:.0f} KB in total, every file within its limit" if not any("KB" in e or "MB" in e for e in errors) else f"Size: {mb*1024:.0f} KB in total")

    # ---- 3. Case studies ----
    companies = []
    xp_path = os.path.join(root, "_data", "experience.yml")
    if os.path.exists(xp_path):
        for co in yaml.safe_load(open(xp_path, encoding="utf-8")) or []:
            name_ = str(co.get("company", "")).strip()
            if name_:
                companies += [name_, name_.split()[0]]
    cs_dir = os.path.join(root, "case-studies")
    folders = sorted(d for d in os.listdir(cs_dir) if os.path.isdir(os.path.join(cs_dir, d))) if os.path.isdir(cs_dir) else []
    permalinks = set()
    for folder in folders:
        path = os.path.join(cs_dir, folder, "README.md")
        name = f"case-studies/{folder}"
        if not os.path.exists(path):
            err(f"{name}: no README.md"); continue
        fm, body = front_matter(path)
        if fm is None:
            err(f"{name}/README.md: no front matter block (--- at the top and bottom)"); continue
        n_err = len(errors)
        for key in ("title", "headline", "permalink", "tags", "kpis"):
            if not fm.get(key):
                err(f"{name}: '{key}' is missing")
        if fm.get("permalink") and fm["permalink"] != f"/case-studies/{folder}/":
            err(f"{name}: permalink must be /case-studies/{folder}/ (it is {fm['permalink']})")
        permalinks.add(fm.get("permalink"))
        if fm.get("marker") and fm["marker"] not in str(fm.get("headline", "")):
            err(f"{name}: marker '{fm['marker']}' must appear word for word in the headline")
        kpis = fm.get("kpis") or []
        if not 1 <= len(kpis) <= 4:
            err(f"{name}: use 1 to 4 KPI cards (found {len(kpis)})")
        for k in kpis:
            if not isinstance(k, dict) or not all(k.get(x) for x in ("value", "label", "kind")):
                err(f"{name}: every KPI needs value, label and kind"); break
        if kpis and not any(str(k.get("kind", "")).lower() == "measured" for k in kpis if isinstance(k, dict)):
            warn(f"{name}: no Measured KPI yet. Fine for now; add one when you have it.")
        for key in ("skills", "knowledge", "tools"):
            v = fm.get(key)
            if v is not None and not isinstance(v, list):
                err(f"{name}: '{key}' must be a list, e.g. [A, B]")
        if not fm.get("tools"):
            warn(f"{name}: no tools listed")
        for p in fm.get("personas") or []:
            if not all(p.get(x) for x in ("name", "role", "needs")):
                err(f"{name}: every persona needs name, role and needs"); break
        sw = fm.get("swimlane")
        if sw:
            lanes = sw.get("lanes") or []
            for s in sw.get("steps") or []:
                if s.get("lane") not in lanes:
                    err(f"{name}: swimlane step '{s.get('text')}' uses lane '{s.get('lane')}', which isn't in lanes"); break
        if "<!-- personas -->" in body and not fm.get("personas"):
            err(f"{name}: the text has <!-- personas --> but there are no personas")
        if "<!-- swimlane -->" in body and not sw:
            err(f"{name}: the text has <!-- swimlane --> but there is no swimlane")
        for key in ("cover",):
            v = fm.get(key)
            if v and not os.path.exists(os.path.join(root, str(v).lstrip("/"))):
                err(f"{name}: {key} {v} isn't in the repo")
        if fm.get("repo") and not str(fm["repo"]).startswith("https://github.com/"):
            err(f"{name}: repo must be a https://github.com/ link")
        if fm.get("youtube") and fm.get("video"):
            warn(f"{name}: both youtube and video are set; youtube is used")
        if not fm.get("impact"):
            warn(f"{name}: no impact line (the value to the organization)")
        for co in companies:
            if re.search(r"\b" + re.escape(co) + r"\b", open(path, encoding="utf-8").read(), re.I):
                err(f"{name}: names '{co}'. Case studies stay company-agnostic; the company belongs in Experience only")
        if len(str(fm.get("headline", ""))) > 170:
            warn(f"{name}: headline is long ({len(fm['headline'])} characters); aim for under 150")
        if len(errors) == n_err:
            ok(f"{name}: fields complete")

    # ---- 4. The story (_data/story.yml): order and homepage picks ----
    story_path = os.path.join(root, "_data", "story.yml")
    if not os.path.exists(story_path):
        err("_data/story.yml is missing: it decides the order of the work")
    else:
        story = yaml.safe_load(open(story_path, encoding="utf-8")) or []
        placed, n_err = [], len(errors)
        for i, ch in enumerate(story, 1):
            if not ch.get("title") or not ch.get("work"):
                err(f"_data/story.yml chapter {i}: needs a title and a work list"); continue
            for f in ch["work"]:
                if f not in folders:
                    err(f"_data/story.yml chapter {i}: '{f}' has no case-study folder")
                if f in placed:
                    err(f"_data/story.yml: '{f}' is in two chapters")
                placed.append(f)
            for f in ch.get("home") or []:
                if f not in ch["work"]:
                    err(f"_data/story.yml chapter {i}: homepage pick '{f}' isn't in this chapter's work")
        for f in folders:
            if f not in placed:
                warn(f"case-studies/{f} isn't in _data/story.yml, so it shows under 'More work'")
        homes = sum(len(ch.get("home") or []) for ch in story)
        if homes > 6:
            warn(f"The homepage shows {homes} pieces of work; 5 or 6 reads best")
        if len(errors) == n_err:
            ok(f"Story: {len(story)} chapters, {len(placed)} pieces of work, {homes} on the homepage")

    # ---- 5. Text: confidentiality, placeholders, links ----
    pages = {"/", "/work/", "/experience/", "/about/", "/privacy/", "/404.html"} | permalinks
    LINK = re.compile(r'(?:href|src)="(/[^"#?]*)|\]\((/[^)#?\s]*)')
    clean = True
    for p in walk(root):
        rel = os.path.relpath(p, root)
        ext = os.path.splitext(p)[1].lower()
        if ext not in TEXT_EXT or rel.startswith(("_templates", "README.md")):
            continue
        text = open(p, encoding="utf-8", errors="ignore").read()
        for pat, why in ALWAYS_BLOCKED:
            m = re.search(pat, text, re.I if "Leader" in pat else 0)
            if m:
                err(f"{rel}: '{m.group(0)}': {why}"); clean = False
        for word in blocklist:
            if re.search(r"\b" + re.escape(word) + r"\b", text, re.I):
                err(f"{rel}: mentions '{word}', which is on your private blocklist"); clean = False
        if ext in {".md", ".html", ".yml"} and not rel.startswith("_layouts"):
            for pat in PLACEHOLDERS:
                m = re.search(pat, text, re.I)
                if m:
                    err(f"{rel}: placeholder left in: '{m.group(0)}'")
        for m in LINK.finditer(text):
            target = m.group(1) or m.group(2)
            if "{{" in target or "{%" in target:
                continue
            if target.startswith(("/assets/", "/case-studies/")) and "." in os.path.basename(target):
                if not os.path.exists(os.path.join(root, target.lstrip("/"))):
                    err(f"{rel}: links to {target}, which isn't in the repo")
            elif target.endswith("/") and target not in pages and not target.startswith("/assets/"):
                err(f"{rel}: links to {target}, which is not a page on the site")
    if clean:
        ok("No confidential terms found" + (f" (checked {len(blocklist)} blocklist entries)" if blocklist else " (no private blocklist given)"))
    return report()


def report():
    for p in passes: print("  ok    " + p)
    for w in warnings: print("  note  " + w)
    for e in errors: print("  FIX   " + e)
    print()
    if errors:
        print(f"Not ready to push: {len(errors)} to fix, {len(warnings)} notes."); sys.exit(1)
    print(f"Ready to push. {len(warnings)} notes, nothing to fix.")


if __name__ == "__main__":
    main()

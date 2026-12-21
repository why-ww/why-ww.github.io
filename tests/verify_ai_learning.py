"""Exercise rendered Jekyll pages using temporary learning records, never real posts."""
import pathlib, shutil, subprocess, tempfile, urllib.parse
import yaml
from bs4 import BeautifulSoup

root = pathlib.Path(__file__).resolve().parents[1]
workspace = tempfile.TemporaryDirectory(prefix="ai-learning-fixtures-")
work = pathlib.Path(workspace.name)
source = work / "source"
shutil.copytree(root, source, ignore=shutil.ignore_patterns(".git", "_site", "node_modules"))
config_path = source / "_config.yml"
config = yaml.safe_load(config_path.read_text(encoding="utf-8"))
config["plugins"] = ["jekyll-seo-tag", "jekyll-feed"]
config["whitelist"] = ["jekyll-seo-tag", "jekyll-feed"]
config_path.write_text(yaml.safe_dump(config, allow_unicode=True), encoding="utf-8")
data_path = source / "_data/ai_learning.yml"
data = yaml.safe_load(data_path.read_text(encoding="utf-8"))
experiments = data["dashboard"]["experiments"]
ids = [e["id"] for e in experiments]
assert len(ids) == len(set(ids)) and len(ids) > 1
for e in experiments:
    e.update(status="not_started", completed_at="", note_url="")
# Isolate fixture records from actual published learning history.
for path in (source / "_posts").glob("*"):
    text = path.read_text(encoding="utf-8")
    if text.startswith("---"):
        front = yaml.safe_load(text.split("---", 2)[1]) or {}
        if "ai-learning" in front.get("tags", []):
            path.unlink()
def save():
    data_path.write_text(yaml.safe_dump(data, allow_unicode=True, sort_keys=False), encoding="utf-8")
def note(name, experiment, status=None, day="02"):
    values = dict(layout="ai-note", title="Fixture learning record", date=f"2020-01-{day} 12:00:00 +0800", tags=["ai-learning"], ai_section="roadmap", experiment_id=experiment)
    if status:
        values.update(learning_status=status)
    if status == "completed":
        values["completed_at"] = f"2020-01-{day}"
        values["result"] = "Fixture observation"
    (source / "_posts" / f"2020-01-{day}-{name}.md").write_text("---\n"+yaml.safe_dump(values, allow_unicode=True)+"---\n\n## 我的理解\n\nTemporary verification record.\n", encoding="utf-8")
def build(label):
    save()
    command = ["docker", "run", "--rm", "-v", str(work)+":/work", "--entrypoint", "jekyll",
               "ghcr.io/actions/jekyll-build-pages:v1.0.13", "build", "--safe",
               "--source", "/work/source", "--destination", "/work/rendered/"+label]
    subprocess.run(command, check=True)
    dest = work / "rendered" / label
    home = BeautifulSoup((dest / "lab/index.html").read_text(encoding="utf-8"), "html.parser")
    route = BeautifulSoup((dest / "lab/roadmap/index.html").read_text(encoding="utf-8"), "html.parser")
    return dest, home, route
def progress(home, route, count, active, next_id):
    total = len(experiments)
    assert home.select_one('[data-type="personal"] span').get_text(strip=True) == f"{count}/{total}"
    assert f"{count} / {total}" in route.select(".path-stats strong")[1].get_text()
    for page in (home, route):
        assert len(page.select(".ref-experiment.completed")) == count
        assert len(page.select(".ref-experiment.in_progress")) == active
        assert not page.select(".task time:empty")
        assert not page.select('.task a[href=""]')
    if next_id:
        item = next(e for e in experiments if e["id"] == next_id)
        assert route.select_one(".next-task")["href"] == "#"+item["anchor"]
        if count or active:
            assert home.select_one(".practice-progress a")["href"].endswith("#"+item["anchor"])
            assert f"{count*100//total}%" in home.select_one(".practice-progress").get_text()
    else:
        assert "个人练习已完成" in home.get_text()
        assert "个人练习已完成" in route.get_text()

dest, home, route = build("initial")
progress(home, route, 0, 0, ids[0])
py_page = BeautifulSoup((dest / "lab/python/index.html").read_text(encoding="utf-8"), "html.parser")
research = BeautifulSoup((dest / "lab/research/index.html").read_text(encoding="utf-8"), "html.parser")
assert len(py_page.select(".study-topic pre")) == 10
assert len(research.select(".study-group")) == 6
llm = BeautifulSoup((dest / "lab/llm/index.html").read_text(encoding="utf-8"), "html.parser")
journal = yaml.safe_load((source / "_data/ai_journal.yml").read_text(encoding="utf-8"))
assert len(llm.select(".lab-chapter")) == len(journal["llm"]["topics"])
assert llm.select_one(".lab-chapter[open]")["id"] == journal["llm"]["current"]
assert len(llm.select(".tokens button")) == 5
assert home.select_one(".course-llm .course-foot a")["href"].endswith("#"+journal["llm"]["current"])
assert len(home.select(".ledger .task")) == 55 + len(journal["projects"])
assert len(home.select(".timeline a")) == len(journal["entries"])
for page in (home, route):
    assert len(page.select('.task[data-kind="official"]')) == 20
    assert "尚无复现记录" in page.select_one("#official-1-2").get_text()
    assert not page.select(".ai-experiment-note")
    assert not page.select(".task:not([data-kind=project]) time")
    assert not page.select(".task:not([data-kind=project]).completed")
    assert page.select_one('[data-kind="personal"] .task-detail dd')
for page in (home, route, llm):
    ids_on_page = [node['id'] for node in page.select('[id]')]
    assert len(ids_on_page) == len(set(ids_on_page))
    for link in page.select('a[href*="#"]'):
        target, anchor = link["href"].split("#", 1)
        dest_page = {"/lab/": home, "/lab/llm/": llm, "/lab/roadmap/": route,
                     "/lab/research/": research, "/lab/python/": py_page, "": page}.get(target)
        if dest_page:
            assert dest_page.find(id=anchor), link
assert len(route.select(".study-picker")) == 10
assert "0/20" == home.select_one('[data-type="official"] span').get_text()
assert all(len(c.select(".chapter-body > h3")) == 3 and c.select_one(".study-review") for c in route.select(".lab-chapter"))
for a in route.select('a[href^="/lab/python/#"]'):
    assert py_page.find(id=a["href"].split("#")[-1])
for a in route.select(".review-link") + research.select(".study-new"):
    q = urllib.parse.parse_qs(urllib.parse.urlparse(a["href"]).query)
    meta = yaml.safe_load(q["value"][0].split("---",2)[1])
    assert meta["layout"] == "ai-note"
    assert "review_chapter" in meta or "research_type" in meta
    assert "experiment_id" not in meta
chapters = [1, 2, 4, 7, 3, 5, 6, 9, 10, 8]
assert [x["id"] for x in route.select(".lab-chapter")] == [f"chapter-{n}" for n in chapters]
assert [a["href"] for a in route.select("#agent a")] == [f"#chapter-{n}" for n in chapters]
assert len(route.select("#chapter-1 .ref-experiment")) == 8
assert len(route.select(".milestones#knowledge a")) == 5
assert home.select_one("#projects .projects a")
assert len(route.select(".ref-experiment")) == len(ids) == 35
assert len(set(e["anchor"] for e in experiments)) == len(ids)
for item in experiments:
    panel = route.find(id=item["anchor"])
    assert panel["data-experiment-id"] == item["id"]
    assert item["check"] in panel.get_text()
    assert panel.find_parent(class_="lab-chapter")["id"] == "chapter-"+str(item["chapter"])
for link in route.select('a[href^="#"]'):
    assert route.find(id=link["href"][1:]), link
for link in home.select('a[href^="/lab/roadmap/#"]'):
    assert route.find(id=link["href"].split("#")[1]), link
template_url = route.select_one(".ai-write-note")["href"]
query = urllib.parse.parse_qs(urllib.parse.urlparse(template_url).query)
assert query["filename"][0].endswith(ids[0]+".md")
assert "experiment_id:" in query["value"][0] and ids[0] in query["value"][0]
assert "learning_status: in_progress" in query["value"][0]
assert "## 疑问与下一步" in query["value"][0]
for slug in ("agent", "infra"):
    reader = BeautifulSoup((dest / "lab/read" / slug / "index.html").read_text(encoding="utf-8"), "html.parser")
    assert reader.select_one(".ai-local-reader")["data-pdf"].startswith("/assets/books/"+slug+".pdf")
note("plain-note", ids[0])  # A note alone must not imply completion.
dest, home, route = build("plain-note")
progress(home, route, 0, 0, ids[0])
assert route.select_one(".ai-experiment-note")
assert "编辑学习笔记" in route.get_text()
note("completed-note", ids[0], "completed", "03")
note("active-note", ids[1], "in_progress", "04")
def study_fixture(name, meta):
    values = dict(layout="ai-note", title=name, date="2020-01-07 12:00:00 +0800", **meta)
    (source / "_posts" / f"2020-01-07-{name}.md").write_text("---\n"+yaml.safe_dump(values)+"---\n\nTest.\n",encoding="utf-8")
study_fixture("review-example", dict(tags=["ai-learning", "ai-review"], review_chapter=1, mastery_level=3, official_done=["1-2"], official_results={"1-2": "Offline playback matched"}))
study_fixture("paper-example", dict(tags=["ai-learning", "ai-research"], research_type="papers"))
dest, home, route = build("mixed")
assert home.select_one('[data-type="official"] span').get_text() == "1/20"
assert "1 / 10" in route.select_one(".path-stats").get_text()
assert "Lv.3" in route.select_one("#chapter-1 .chapter-head small").get_text()
for page in (home, route):
    assert len(page.select('.task.completed[data-kind="official"]')) == 1
    assert page.select_one('#official-1-2 .ai-experiment-note')
    assert not page.select_one('#official-1-1 .ai-experiment-note')
    assert "已复现" in page.select_one('#official-1-2').get_text()
    assert "Fixture observation" in page.select_one(".ref-experiment.completed").get_text()
    assert "Offline playback matched" in page.select_one('#official-1-2').get_text()
assert route.select_one("#review-1 a").get_text().startswith("查看")
research = BeautifulSoup((dest / "lab/research/index.html").read_text(encoding="utf-8"), "html.parser")
assert len(research.select(".study-entry")) == 1
assert "paper-example" in research.select_one("#papers .study-entry").get_text()
for f in (source / "_posts").glob("2020-01-07-*-example.md"): f.unlink()
progress(home, route, 1, 1, ids[1])
assert route.select_one(".ref-experiment.completed time").get_text(strip=True) == "2020-01-03"
note_href = route.select_one(".ref-experiment.completed .ai-experiment-note")["href"]
assert (dest / note_href.lstrip("/")).is_file()
assert "Fixture learning record" in (dest / note_href.lstrip("/")).read_text(encoding="utf-8")
# Complete through the persisted YAML fallback, with no linked records.
for path in (source / "_posts").glob("*plain-note.md"): path.unlink()
for path in (source / "_posts").glob("*completed-note.md"): path.unlink()
for path in (source / "_posts").glob("*active-note.md"): path.unlink()
for e in experiments[:8]: e.update(status="completed", completed_at="2020-01-05")
dest, home, route = build("chapter-two")
progress(home, route, 8, 0, ids[8])
assert route.select_one("#chapter-2[open]")
assert len(route.select(".lab-chapter:not(:has(.ref-experiment:not(.completed)))")) == 1
assert "第 2 章" in home.select_one(".practice-progress a").get_text(strip=True)
for e in experiments: e.update(status="completed", completed_at="2020-01-05")
dest, home, route = build("completed")
progress(home, route, len(ids), 0, None)
assert "0/20" == home.select_one('[data-type="official"] span').get_text()
assert "0 / 10" in route.select_one(".path-stats").get_text()
assert len(route.select(".lab-chapter:not(:has(.ref-experiment:not(.completed)))")) == 10
print("PASS: default state, draft note, latest note status, next task, note links, dates, 100% completion and PDF readers")

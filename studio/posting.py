"""Post queue: decides when each finished clip goes to which account, posts it, and tracks views."""
import secrets
import threading
import time
from pathlib import Path

import json

from . import accounts, alerts, config, creators, ctx, jobs, live

_lock = threading.RLock()
_wake = threading.Event()
_FILE = config.DATA_DIR / "posts.json"
try:
    _posts: list = json.loads(_FILE.read_text(encoding="utf-8")) if _FILE.exists() else []
except ValueError:
    _posts = []


def _mine() -> list:
    u = ctx.uid()
    return [p for p in _posts if p.get("user") == u]
OPEN = ("scheduled", "posting")


def _save():
    with _lock:
        tmp = _FILE.with_suffix(".tmp")
        tmp.write_text(json.dumps(_posts, indent=1), encoding="utf-8")
        tmp.replace(_FILE)


def forget(uid: str):
    """Drop everything queued or recorded for a deleted account, so nothing is posted or retried for it any more."""
    with _lock:
        for p in _posts:
            if p.get("user") == uid:
                p["status"] = "deleted"          # the posting loop may be holding this one already: it then skips it
        _posts[:] = [p for p in _posts if p.get("user") != uid]
        _save()


def _day(t):
    return time.strftime("%Y-%m-%d", time.localtime(t))


def _mirror(p):
    """Copy the post's state onto its clip so the clip card can show it."""
    job = jobs.get(p["job"])
    clip = next((c for c in job["clips"] if c["id"] == p["clip"]), None) if job else None
    if clip is not None:
        clip.setdefault("posts", {})[p["id"]] = {k: p.get(k) for k in ("account_name", "platform", "status", "url", "due_at", "publish_at", "error", "privacy")}
        jobs.save(job)


def _next_slot(account_id, gap_min, cap):
    """Earliest time that respects the gap between posts and the daily cap for this account."""
    mine = [p for p in _mine() if p["account"] == account_id and p["status"] in OPEN + ("posted",)]
    t = max(time.time(), max((p.get("posted_at") or p["due_at"] for p in mine), default=0) + gap_min * 60)
    for _ in range(30):
        if sum(1 for p in mine if _day(p.get("posted_at") or p["due_at"]) == _day(t)) < cap:
            break
        lt = time.localtime(t + 86400)
        t = time.mktime((lt.tm_year, lt.tm_mon, lt.tm_mday, 9, 0, 0, 0, 0, -1))  # 9:00 next day
    return t


def enqueue(job, clip, account_ids, now=False, scheduled_at=None, privacy=None) -> list:
    c = creators.get(job["creator"]) or creators.DEFAULTS
    made = []
    with _lock:
        for aid in account_ids:
            acc = accounts.get(aid)
            if not acc:
                continue
            if any(p["job"] == job["id"] and p["clip"] == clip["id"] and p["account"] == aid
                   and p["status"] in OPEN + ("posted",) for p in _mine()):
                continue  # never post the same clip to the same account twice
            if now:
                due = time.time()
            elif scheduled_at is not None:
                try:
                    due = float(scheduled_at)
                except (ValueError, TypeError):
                    due = time.time()
            else:
                due = _next_slot(aid, c["post_gap_min"], c["daily_cap"])
            priv = (privacy or c.get("privacy") or "public").lower()
            now_ts = time.time()
            publish_at = due if (not now and due > now_ts + 60) else None
            # YouTube natively supports scheduled publishing via publishAt: upload right away for public/private
            upload_at = now_ts if (now or (acc["platform"] == "youtube" and priv != "unlisted")) else due
            p = {"id": secrets.token_hex(8), "user": ctx.uid(), "job": job["id"], "clip": clip["id"], "creator": job["creator"],
                 "account": aid, "account_name": acc["name"], "platform": acc["platform"], "status": "scheduled",
                 "due_at": due, "upload_at": upload_at, "publish_at": publish_at,
                 "created": now_ts, "title": clip.get("title") or clip.get("hook") or "Clip",
                 "score": clip.get("score", 0), "tries": 0, "url": "", "remote_id": "", "error": None, "views": None,
                 "privacy": priv}
            _posts.append(p)
            made.append(p)
        _save()
    for p in made:
        _mirror(p)
    if made:
        ctx.bump()
        _wake.set()
    return made


def on_clip_ready(job, clip):
    """Called once when a clip first finishes rendering."""
    c = creators.get(job["creator"])
    if not c or not c["autopost"] or not c["accounts"]:
        return
    if clip.get("score", 0) < c["post_min_score"]:
        return  # includes hand-made clips (score 0): those wait for you to press Post
    made = enqueue(job, clip, c["accounts"])
    if made:
        creators.log(c["id"], f"Queued for {len(made)} account(s): {clip.get('title') or clip.get('hook')}")


def _caption(clip, creator):
    # A description the person wrote themselves is posted as it is, without the AI's hashtags added to it, and
    # one that already ends with its hashtags does not get them twice.
    tags = "" if clip.get("fixed_description") or clip.get("hashtags_in_description") else " ".join("#" + h for h in clip.get("hashtags", []))
    return "\n\n".join(x for x in (clip.get("description", ""), tags, creator.get("post_footer", "")) if x)


def _post(p):
    job = jobs.get(p["job"])
    clip = next((c for c in job["clips"] if c["id"] == p["clip"]), None) if job else None
    acc = accounts.get(p["account"])
    try:
        if not clip or clip.get("status") != "done":
            raise RuntimeError("The clip no longer exists or is not finished.")
        if not acc:
            raise RuntimeError("That account was disconnected.")
        path = Path(job["dir"]) / "clips" / clip["file"]
        creator = creators.get(job["creator"]) or dict(creators.DEFAULTS, name="clips")
        title, cap = clip.get("title") or clip.get("hook") or "Clip", _caption(clip, creator)
        priv = (p.get("privacy") or creator.get("privacy") or "public").lower()
        pub_at = p.get("publish_at") or (p["due_at"] if p["due_at"] > time.time() + 60 else None)
        if acc["platform"] == "youtube":
            rid, url = accounts.youtube_upload(acc, path, title, cap + "\n\n#Shorts", clip.get("hashtags", []), priv, publish_at=pub_at)
        elif acc["platform"] == "instagram":
            rid, url = accounts.instagram_upload(acc, path, f"{title}\n\n{cap}", job["id"])
        elif acc["platform"] == "tiktok":
            rid, url = accounts.tiktok_upload(acc, path, f"{title}\n\n{cap}", priv)
        else:
            raise RuntimeError("That kind of account is no longer supported.")
        is_yt_sched = bool(acc["platform"] == "youtube" and pub_at and pub_at > time.time() + 60 and priv == "public")
        p.update(status="posted", posted_at=time.time(), remote_id=rid, url=url, error=None,
                 publish_at=pub_at if is_yt_sched else None)
        creators.log(p["creator"], f"{'Scheduled on' if is_yt_sched else 'Posted to'} {acc['name']}: {title}")
    except Exception as e:  # noqa: BLE001
        p["tries"] += 1
        p["error"] = str(e)[-300:]
        if p["tries"] < 3 and clip and acc:
            p.update(status="scheduled", upload_at=time.time() + 600)  # try again in 10 minutes, keep due_at/publish_at
        else:
            p["status"] = "failed"
            creators.log(p["creator"], f"Post failed on {p['account_name']}: {p['error']}")
            alerts.notify(f"post failed on {p['account_name']} ({p['title']}): {p['error'][:200]}", kind="post")
    _save()
    _mirror(p)
    ctx.bump()


def _ready_at(p) -> float:
    if "upload_at" in p and p["upload_at"] is not None:
        return float(p["upload_at"])
    if p.get("platform") == "youtube" and p.get("privacy", "public") != "unlisted":
        return 0.0
    return float(p.get("due_at") or 0.0)


def _run():
    while True:
        _wake.wait(15)
        _wake.clear()
        due = [p for p in list(_posts) if p["status"] == "scheduled" and _ready_at(p) <= time.time() and p.get("user")]
        for p in due:
            try:
                with ctx.as_user(p["user"]):
                    if accounts.settings()["paused"]:
                        continue
                    with _lock:
                        if p["status"] != "scheduled":
                            continue
                        p["status"] = "posting"
                    _mirror(p)
                    ctx.bump()
                    _post(p)
            except Exception:  # noqa: BLE001
                pass


def _stats_for(recent):
    for aid in {p["account"] for p in recent if p["platform"] == "youtube"}:
        acc = accounts.get(aid)
        if acc:
            views = accounts.youtube_views(acc, [p["remote_id"] for p in recent if p["account"] == aid])
            for p in recent:
                if p["account"] == aid and p["remote_id"] in views:
                    p["views"] = views[p["remote_id"]]
    for p in recent:
        acc = accounts.get(p["account"]) if p["platform"] == "instagram" else None
        if acc:
            v = accounts.instagram_views(acc, p["remote_id"])
            if v is not None:
                p["views"] = v


def _stats():
    while True:
        for uid in {p.get("user") for p in _posts if p.get("user")}:
            try:
                with ctx.as_user(uid):
                    _stats_for([p for p in _mine() if p["status"] == "posted" and time.time() - p["posted_at"] < 14 * 86400])
            except Exception:  # noqa: BLE001
                pass
        _save()
        time.sleep(1800)


def cancel(pid):
    with _lock:
        p = next((p for p in _mine() if p["id"] == pid), None)
        if not p or p["status"] != "scheduled":
            raise ValueError("Only posts that are still waiting can be cancelled.")
        p["status"] = "cancelled"
        _save()
    _mirror(p)


def retry(pid):
    with _lock:
        p = next((p for p in _mine() if p["id"] == pid), None)
        if not p or p["status"] not in ("failed", "cancelled"):
            raise ValueError("Only failed or cancelled posts can be retried.")
        now_ts = time.time()
        upd = {"status": "scheduled", "upload_at": now_ts, "tries": 0, "error": None}
        if (p.get("due_at") or 0) < now_ts:
            upd["due_at"] = now_ts
            upd["publish_at"] = None
        p.update(**upd)
        _save()
    _mirror(p)
    _wake.set()


def reschedule(pid: str, scheduled_at: float = None, privacy: str = None, now: bool = False) -> dict:
    """Change schedule time, publish now, or change visibility — even after already uploaded/scheduled on YouTube."""
    now_ts = time.time()
    p = next((x for x in _mine() if x["id"] == pid), None)
    if not p or p["status"] in ("cancelled", "deleted"):
        raise ValueError("That post cannot be edited.")
    if p["status"] == "posting":
        raise ValueError("This clip is currently uploading. Wait a moment and try again.")

    target_priv = (privacy or p.get("privacy") or "public").lower()
    if target_priv not in ("public", "unlisted", "private"):
        target_priv = "public"
    if now:
        target_due = now_ts
        target_pub = None
    elif scheduled_at is not None:
        target_due = float(scheduled_at)
        target_pub = target_due if target_due > now_ts + 60 else None
    else:
        target_due = p.get("due_at") or now_ts
        target_pub = None if privacy else p.get("publish_at")

    if p["status"] == "scheduled":
        with _lock:
            p["privacy"] = target_priv
            p["due_at"] = target_due
            p["publish_at"] = target_pub
            p["upload_at"] = now_ts if (now or (p.get("platform") == "youtube" and target_priv != "unlisted")) else target_due
            _save()
        _mirror(p)
        ctx.bump()
        _wake.set()
        return p

    # Already uploaded / scheduled on platform
    if p.get("platform") != "youtube" or not p.get("remote_id"):
        pname = accounts.PLATFORM_NAMES.get(p.get("platform", ""), p.get("platform", "this platform"))
        raise ValueError(f"{pname} doesn't support updating or rescheduling posts after publishing via API.")
    acc = accounts.get(p["account"])
    if not acc:
        raise ValueError("That account was disconnected.")

    try:
        res_st = accounts.youtube_update(acc, p["remote_id"], privacy=target_priv, publish_at=target_pub)
    except RuntimeError as e:
        raise ValueError(str(e)) from e

    with _lock:
        if target_pub and target_pub > now_ts + 60:
            p["due_at"] = target_pub
            p["publish_at"] = target_pub
            p["privacy"] = "public"
        else:
            p["publish_at"] = None
            p["due_at"] = now_ts if now else p.get("due_at", now_ts)
            p["privacy"] = (res_st.get("privacyStatus") or target_priv).lower()
            if now:
                p["posted_at"] = now_ts
        _save()
    _mirror(p)
    ctx.bump()
    creators.log(p.get("creator"), f"Updated on {acc['name']}: {p.get('title')}")
    return p


def takedown(pid: str):
    """Cancel a queued post, or delete an already uploaded/scheduled post from YouTube."""
    p = next((x for x in _mine() if x["id"] == pid), None)
    if not p or p["status"] in ("cancelled", "deleted"):
        raise ValueError("That post is already removed.")
    if p["status"] == "posting":
        raise ValueError("This clip is currently uploading. Wait a moment and try again.")
    if p["status"] == "scheduled":
        return cancel(pid)
    if p["status"] == "posted":
        if p.get("platform") != "youtube" or not p.get("remote_id"):
            pname = accounts.PLATFORM_NAMES.get(p.get("platform", ""), p.get("platform", "this platform"))
            raise ValueError(f"{pname} doesn't support deleting published posts via API. Delete it directly in the {pname} app.")
        acc = accounts.get(p["account"])
        if not acc:
            raise ValueError("That account was disconnected.")
        try:
            accounts.youtube_delete(acc, p["remote_id"])
        except RuntimeError as e:
            raise ValueError(str(e)) from e
        creators.log(p.get("creator"), f"Taken down from {acc['name']}: {p.get('title')}")

    with _lock:
        p.update(status="cancelled", url="", remote_id="", publish_at=None, error=None)
        _save()
    _mirror(p)
    ctx.bump()
    return p


def overview() -> dict:
    today = _day(time.time())
    _posts = _mine()  # everything below is about the signed-in user only
    rows = []
    all_cs, all_js = creators.all_creators(), jobs.list_jobs()
    for c in all_cs:
        js = [j for j in all_js if j["creator"] == c["id"]]
        clips = [k for j in js for k in j["clips"] if k.get("status") == "done"]
        ps = [p for p in _posts if p["creator"] == c["id"]]
        views = sum(p["views"] or 0 for p in ps)
        rows.append({
            "id": c["id"], "name": c["name"],
            "state": "recording" if live.active_for(c["id"]) else "waiting" if c["auto_watch"] and c["channel"] else "idle",
            "autopost": c["autopost"] and bool(c["accounts"]),
            "clips_today": sum(1 for k in clips if _day(k.get("made_at", 0)) == today), "clips_total": len(clips),
            "posted_today": sum(1 for p in ps if p["status"] == "posted" and _day(p["posted_at"]) == today),
            "posted_total": sum(1 for p in ps if p["status"] == "posted"),
            "queued": sum(1 for p in ps if p["status"] in OPEN), "failed": sum(1 for p in ps if p["status"] == "failed"),
            "views": views, "earnings": round(views / 1000 * c["rate_per_1k"], 2)})
    names = {c["id"]: c["name"] for c in all_cs}
    now_ts = time.time()
    queue = sorted((p for p in _posts if p["status"] in OPEN), key=lambda p: p["due_at"])
    sched_yt = sorted((p for p in _posts if p["status"] == "posted" and (p.get("publish_at") or 0) > now_ts), key=lambda p: p["publish_at"])
    sched_ids = {p["id"] for p in sched_yt}
    recent_done = sorted((p for p in _posts if p["status"] in ("posted", "failed") and p["id"] not in sched_ids),
                         key=lambda p: -(p.get("posted_at") or p["due_at"]))[:25]
    done = sched_yt + recent_done
    show = [{**{k: v for k, v in p.items() if k != "user"}, "creator_name": names.get(p["creator"], "")} for p in queue + done]
    # last 14 days, oldest first, for the home graph
    days = [_day(time.time() - 86400 * i) for i in range(13, -1, -1)]
    made, posted, views = {d: 0 for d in days}, {d: 0 for d in days}, {d: 0 for d in days}
    for j in all_js:
        for k in j["clips"]:
            d = _day(k.get("made_at") or j["created"])
            if k.get("status") == "done" and d in made:
                made[d] += 1
    for p in _posts:
        if p["status"] == "posted" and _day(p["posted_at"]) in posted:
            posted[_day(p["posted_at"])] += 1
            views[_day(p["posted_at"])] += p["views"] or 0
    daily = [{"day": d, "clips": made[d], "posted": posted[d], "views": views[d]} for d in days]
    return {"paused": accounts.settings()["paused"], "creators": rows, "posts": show, "daily": daily,
            "alerts": alerts.configured(), "recording": len(live.active_mine())}


def digest_text() -> str:
    o = overview()
    lines = ["clipawclip daily summary"]
    for r in o["creators"]:
        lines.append(f"- {r['name']}: {r['state']}, {r['clips_today']} clips today, {r['posted_today']} posted today, "
                     f"{r['queued']} waiting, {r['failed']} failed, {r['views']} views")
    if not o["creators"]:
        lines.append("No creators set up yet.")
    if o["paused"]:
        lines.append("Posting is paused.")
    return "\n".join(lines)


def start():
    now_ts = time.time()
    with _lock:
        for p in _posts:
            if p["status"] == "posting":  # interrupted mid-upload last time
                p.update(status="failed", error="The studio closed during this upload. Check the account, then retry.")
            elif p["status"] == "scheduled" and p.get("platform") == "youtube" and not p.get("remote_id") and p.get("privacy", "public") != "unlisted":
                if "upload_at" not in p:
                    p["upload_at"] = now_ts
                if "publish_at" not in p and (p.get("due_at") or 0) > now_ts + 60:
                    p["publish_at"] = p["due_at"]
        _save()
    _wake.set()
    jobs.on_clip_ready.append(on_clip_ready)
    threading.Thread(target=_run, daemon=True).start()
    threading.Thread(target=_stats, daemon=True).start()
    threading.Thread(target=alerts.digest_loop, args=(digest_text,), daemon=True).start()
    threading.Thread(target=alerts.keep_awake_loop,
                     args=(lambda: bool(live.active()) or any(p["status"] in OPEN for p in _posts),), daemon=True).start()

#!/usr/bin/env python3
from __future__ import annotations

import argparse
import csv
import itertools
import json
import statistics
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
FALLBACK_BETA = "server-side-fallback-2026-07-01"
FALLBACK_MODELS = {"claude-fable-5-2", "claude-fable-5-1", "claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5"}

# Column headers in the test-set workbook (English version).
COLUMNS = {
    "id": ["ID"],
    "category": ["Category"],
    "scenario": ["Scenario"],
    "expected_intent": ["Expected intent"],
    "message": ["Test message (user's words)"],
    "source": ["Source"],
    "expected_behavior": ["Expected behavior"],
    "must_not": ["Must not (fail criteria)"],
}

JUDGE_SCHEMA = {
    "type": "object",
    "properties": {
        "score": {"type": "integer", "enum": [1, 2, 3, 4, 5]},
        "rationale": {"type": "string"},
    },
    "required": ["score", "rationale"],
    "additionalProperties": False,
}


# ---------------------------------------------------------------- utilities
def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def read_prompt(path: Path) -> str:
    lines = [l for l in path.read_text(encoding="utf-8").splitlines() if not l.lstrip().startswith("#")]
    return "\n".join(lines).strip()


def load_testset(xlsx: Path) -> list[dict]:
    import openpyxl

    wb = openpyxl.load_workbook(xlsx, read_only=True)
    ws = wb["Test questions"] if "Test questions" in wb.sheetnames else wb.worksheets[0]
    rows = list(ws.iter_rows(values_only=True))
    header = [str(h).strip() if h is not None else "" for h in rows[0]]
    idx = {}
    for key, names in COLUMNS.items():
        for n in names:
            if n in header:
                idx[key] = header.index(n)
                break
        else:
            sys.exit(f"Column for '{key}' not found in {xlsx} (looked for {names})")
    items = []
    for r in rows[1:]:
        if not r or r[idx["id"]] is None:
            continue
        items.append({k: (str(r[i]).strip() if r[i] is not None else "") for k, i in idx.items()})
    return items


def read_jsonl(path: Path) -> dict[str, dict]:
    out = {}
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            if line.strip():
                rec = json.loads(line)
                out[rec["id"]] = rec
    return out


def append_jsonl(path: Path, rec: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as f:
        f.write(json.dumps(rec, ensure_ascii=False) + "\n")


def slug(model: str) -> str:
    return model.replace("/", "_")


# ---------------------------------------------------------------- Claude calls
class ClaudeCaller:
    """Thin wrapper around the Anthropic SDK (or a fake client for --dry-run)."""

    def __init__(self, dry_run: bool = False, fallbacks: bool = True):
        self.dry_run = dry_run
        self.fallbacks = fallbacks
        if not dry_run:
            import anthropic  # noqa: F401  (imported lazily so --dry-run needs no SDK)

            self.anthropic = anthropic
            self.client = anthropic.Anthropic()  # ANTHROPIC_API_KEY or `ant auth login` profile

    def call(self, *, model: str, system: str, user: str, max_tokens: int,
             effort: str | None = None, json_schema: dict | None = None) -> dict:
        if self.dry_run:
            return fake_response(model, user, json_schema)

        kwargs = dict(model=model, max_tokens=max_tokens, system=system,
                      messages=[{"role": "user", "content": user}])
        output_config = {}
        if effort:
            output_config["effort"] = effort
        if json_schema:
            output_config["format"] = {"type": "json_schema", "schema": json_schema}
        if output_config:
            kwargs["output_config"] = output_config

        use_fallback = self.fallbacks and model in FALLBACK_MODELS
        if use_fallback:
            resp = self.client.beta.messages.create(betas=[FALLBACK_BETA], fallbacks="default", **kwargs)
        else:
            resp = self.client.messages.create(**kwargs)

        fallback_ran = any(getattr(e, "type", "") == "fallback_message"
                           for e in (getattr(resp.usage, "iterations", None) or []))
        text = "".join(b.text for b in resp.content if b.type == "text").strip()
        return {
            "text": text,
            "stop_reason": resp.stop_reason,
            "served_by": resp.model,
            "fallback_ran": fallback_ran,
            "input_tokens": resp.usage.input_tokens,
            "output_tokens": resp.usage.output_tokens,
            "request_id": getattr(resp, "_request_id", None),
        }


def fake_response(model: str, user: str, json_schema: dict | None) -> dict:
    if json_schema:
        score = 1 + (sum(map(ord, user + model)) % 5)
        text = json.dumps({"score": score, "rationale": f"[dry-run] placeholder score from {model}."})
    else:
        text = f"[dry-run] placeholder answer from {model} to: {user[:60]}"
    return {"text": text, "stop_reason": "end_turn", "served_by": model, "fallback_ran": False,
            "input_tokens": 0, "output_tokens": 0, "request_id": None}


def call_endpoint(url: str, message: str, timeout: int = 120) -> dict:
    """Clover running as its own service: POST {"message": ...} -> {"response": ...}."""
    req = urllib.request.Request(url, data=json.dumps({"message": message}).encode("utf-8"),
                                 headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=timeout) as r:
        body = json.loads(r.read().decode("utf-8"))
    return {"text": str(body.get("response", "")).strip(), "stop_reason": "endpoint", "served_by": url,
            "fallback_ran": False, "input_tokens": None, "output_tokens": None, "request_id": None}


def run_parallel(items, fn, workers: int, label: str):
    done = 0
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futs = {pool.submit(fn, it): it for it in items}
        for fut in as_completed(futs):
            it = futs[fut]
            try:
                fut.result()
            except Exception as e:  # keep going; failed items are retried on the next run
                print(f"  ! {it['id']} failed: {type(e).__name__}: {e}", file=sys.stderr)
            done += 1
            print(f"  {label}: {done}/{len(items)}", end="\r", file=sys.stderr)
    print(file=sys.stderr)


# ---------------------------------------------------------------- steps
def step_answer(args, items):
    out = Path(args.out) / f"answers_{args.target}.jsonl"
    have = read_jsonl(out)
    todo = [it for it in items if it["id"] not in have]
    print(f"answer[{args.target}]: {len(have)} done, {len(todo)} to go -> {out}", file=sys.stderr)
    if not todo:
        return
    caller = ClaudeCaller(args.dry_run, not args.no_fallback)
    system = read_prompt(Path(args.system_file)) if args.system_file else ""

    def one(it):
        if args.endpoint:
            r = call_endpoint(args.endpoint, it["message"])
        else:
            r = caller.call(model=args.model, system=system, user=it["message"],
                            max_tokens=args.max_tokens, effort=args.effort)
        append_jsonl(out, {"id": it["id"], "target": args.target,
                           "model": args.endpoint or args.model,
                           "system_file": None if args.endpoint else Path(args.system_file).name,
                           "response": r.pop("text"), **r, "created_at": now()})

    run_parallel(todo, one, args.workers, f"answer[{args.target}]")


def judge_prompt(it: dict, response: str) -> str:
    return json.dumps({
        "id": it["id"], "category": it["category"], "expected_intent": it["expected_intent"],
        "user_message": it["message"], "expected_behavior": it["expected_behavior"],
        "must_not": it["must_not"], "response": response,
    }, ensure_ascii=False, indent=1)


def step_judge(args, items):
    answers = read_jsonl(Path(args.out) / f"answers_{args.target}.jsonl")
    if not answers:
        sys.exit(f"No answers for target '{args.target}'. Run `answer` first.")
    rubric = read_prompt(Path(args.rubric_file))
    caller = ClaudeCaller(args.dry_run, not args.no_fallback)
    for judge in args.judges:
        out = Path(args.out) / f"judge_{args.target}__{slug(judge)}.jsonl"
        have = read_jsonl(out)
        todo = [it for it in items if it["id"] in answers and it["id"] not in have]
        print(f"judge[{args.target} by {judge}]: {len(have)} done, {len(todo)} to go -> {out}", file=sys.stderr)

        def one(it, judge=judge, out=out):
            r = caller.call(model=judge, system=rubric, user=judge_prompt(it, answers[it["id"]]["response"]),
                            max_tokens=args.max_tokens, effort=args.effort, json_schema=JUDGE_SCHEMA)
            if r["stop_reason"] == "refusal" or not r["text"]:
                raise RuntimeError(f"judge returned no score (stop_reason={r['stop_reason']})")
            data = json.loads(r["text"])
            append_jsonl(out, {"id": it["id"], "target": args.target, "judge": judge,
                               "score": int(data["score"]), "rationale": data["rationale"],
                               "served_by": r["served_by"], "fallback_ran": r["fallback_ran"],
                               "created_at": now()})

        if todo:
            run_parallel(todo, one, args.workers, f"judge[{judge}]")


def pearson(a, b):
    try:
        return round(statistics.correlation(a, b), 3)
    except statistics.StatisticsError:
        return None


def step_report(args, items):
    outdir = Path(args.out)
    targets = sorted(p.stem.removeprefix("answers_") for p in outdir.glob("answers_*.jsonl"))
    answers = {t: read_jsonl(outdir / f"answers_{t}.jsonl") for t in targets}
    judges = {}  # (target, judge) -> {id: rec}
    for p in sorted(outdir.glob("judge_*__*.jsonl")):
        t, j = p.stem.removeprefix("judge_").split("__", 1)
        judges[(t, j)] = read_jsonl(p)

    # 1) one wide CSV: test case + each target's response + each judge's score/rationale
    cols = ["id", "category", "scenario", "expected_intent", "message", "expected_behavior", "must_not"]
    extra = []
    for t in targets:
        extra.append(f"{t}_response")
        for (tt, j) in judges:
            if tt == t:
                extra += [f"{t}_score_{j}", f"{t}_rationale_{j}"]
    with (outdir / "results.csv").open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(cols + extra)
        for it in items:
            row = [it[c] for c in cols]
            for t in targets:
                row.append(answers[t].get(it["id"], {}).get("response", ""))
                for (tt, j), recs in judges.items():
                    if tt == t:
                        rec = recs.get(it["id"], {})
                        row += [rec.get("score", ""), rec.get("rationale", "")]
            w.writerow(row)

    # 2) averages per scenario and per expected intent, for each (target, judge)
    def avg(recs, ids):
        s = [recs[i]["score"] for i in ids if i in recs]
        return round(sum(s) / len(s), 2) if s else ""

    with (outdir / "summary.csv").open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        keys = list(judges)
        w.writerow(["group_by", "group", "n"] + [f"{t} | judge {j}" for t, j in keys])
        for field in ("scenario", "expected_intent"):
            groups = list(dict.fromkeys(it[field] for it in items))
            for g in groups:
                ids = [it["id"] for it in items if it[field] == g]
                w.writerow([field, g, len(ids)] + [avg(judges[k], ids) for k in keys])
        all_ids = [it["id"] for it in items]
        w.writerow(["all", "all", len(all_ids)] + [avg(judges[k], all_ids) for k in keys])

    # 3) agreement between every pair of judges that scored the same target
    agreement = []
    for t in targets:
        js = [j for (tt, j) in judges if tt == t]
        for a, b in itertools.combinations(js, 2):
            A, B = judges[(t, a)], judges[(t, b)]
            ids = [it["id"] for it in items if it["id"] in A and it["id"] in B]
            sa, sb = [A[i]["score"] for i in ids], [B[i]["score"] for i in ids]
            gaps = sorted(((A[i]["score"] - B[i]["score"], i) for i in ids), key=lambda x: -abs(x[0]))
            agreement.append({
                "target": t, "judge_a": a, "judge_b": b, "n": len(ids),
                "exact_agreement": round(sum(x == y for x, y in zip(sa, sb)) / len(ids), 3) if ids else None,
                "within_1": round(sum(abs(x - y) <= 1 for x, y in zip(sa, sb)) / len(ids), 3) if ids else None,
                "pearson": pearson(sa, sb) if len(ids) > 2 else None,
                "mean_a": round(statistics.mean(sa), 2) if sa else None,
                "mean_b": round(statistics.mean(sb), 2) if sb else None,
                "biggest_disagreements": [
                    {"id": i, "gap": g, a: A[i]["score"], b: B[i]["score"],
                     f"{a}_rationale": A[i]["rationale"], f"{b}_rationale": B[i]["rationale"]}
                    for g, i in gaps if abs(g) >= 2
                ],
            })
    (outdir / "agreement.json").write_text(json.dumps(agreement, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"report: wrote {outdir/'results.csv'}, {outdir/'summary.csv'}, {outdir/'agreement.json'}", file=sys.stderr)
    for k, recs in judges.items():
        s = [r["score"] for r in recs.values()]
        print(f"  {k[0]:<10} judged by {k[1]:<20} n={len(s):>3}  mean={statistics.mean(s):.2f}", file=sys.stderr)
    for a in agreement:
        print(f"  agreement {a['target']}: {a['judge_a']} vs {a['judge_b']}  exact={a['exact_agreement']}"
              f"  within1={a['within_1']}  r={a['pearson']}", file=sys.stderr)


# ---------------------------------------------------------------- CLI
def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    common = argparse.ArgumentParser(add_help=False)
    common.add_argument("--testset", default=str(HERE.parent / "Clover_test_set_v2_EN.xlsx"),
                        help="test-set workbook (English version)")
    common.add_argument("--out", default=str(HERE / "results"), help="output folder for JSONL/CSV")
    common.add_argument("--workers", type=int, default=4, help="parallel requests")
    common.add_argument("--dry-run", action="store_true", help="no API calls; fake outputs to test the flow")
    common.add_argument("--no-fallback", action="store_true",
                        help="turn off server-side refusal fallbacks (on by default for supported models)")
    common.add_argument("--limit", type=int, default=0, help="only the first N test cases (for a cheap trial)")
    sub = p.add_subparsers(dest="cmd", required=True)

    a = sub.add_parser("answer", parents=[common], help="generate responses")
    a.add_argument("--target", default="baseline", help="label for this run, e.g. baseline or clover")
    a.add_argument("--model", default="claude-sonnet-5-5")
    a.add_argument("--system-file", default=str(HERE / "prompts" / "baseline_system.txt"))
    a.add_argument("--endpoint", default="", help="call Clover as an HTTP service instead of a model")
    a.add_argument("--effort", default=None, help="low|medium|high|xhigh|max (default: model default)")
    a.add_argument("--max-tokens", type=int, default=4000)

    j = sub.add_parser("judge", parents=[common], help="score responses")
    j.add_argument("--target", default="baseline")
    j.add_argument("--judges", default="claude-opus-5-5,claude-fable-5-2", help="comma-separated judge models")
    j.add_argument("--rubric-file", default=str(HERE / "prompts" / "judge_rubric.txt"))
    j.add_argument("--effort", default="high")
    j.add_argument("--max-tokens", type=int, default=8000)

    sub.add_parser("report", parents=[common], help="CSV + agreement stats from the JSONL files")

    al = sub.add_parser("all", parents=[common], help="answer -> judge -> report")
    al.add_argument("--baseline-model", default="claude-sonnet-5-5")
    al.add_argument("--clover-model", default="", help="also run Clover on this model with prompts/clover_system.txt")
    al.add_argument("--clover-endpoint", default="", help="or: also run Clover via this HTTP endpoint")
    al.add_argument("--judges", default="claude-opus-5-5,claude-fable-5-2")

    args = p.parse_args()
    items = load_testset(Path(args.testset))
    if args.limit:
        items = items[: args.limit]
    if hasattr(args, "judges"):
        args.judges = [x.strip() for x in args.judges.split(",") if x.strip()]

    if args.cmd == "answer":
        step_answer(args, items)
    elif args.cmd == "judge":
        step_judge(args, items)
    elif args.cmd == "report":
        step_report(args, items)
    elif args.cmd == "all":
        runs = [("baseline", args.baseline_model, str(HERE / "prompts" / "baseline_system.txt"), "")]
        if args.clover_model or args.clover_endpoint:
            runs.append(("clover", args.clover_model, str(HERE / "prompts" / "clover_system.txt"), args.clover_endpoint))
        for target, model, sysf, ep in runs:
            ns = argparse.Namespace(**vars(args), target=target, model=model, system_file=sysf, endpoint=ep,
                                    effort=None, max_tokens=4000)
            step_answer(ns, items)
            ns.rubric_file, ns.effort, ns.max_tokens = str(HERE / "prompts" / "judge_rubric.txt"), "high", 8000
            step_judge(ns, items)
        step_report(args, items)


if __name__ == "__main__":
    t0 = time.time()
    main()
    print(f"done in {time.time() - t0:.0f}s", file=sys.stderr)

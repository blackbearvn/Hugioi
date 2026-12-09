#!/usr/bin/env python3
"""Repeatable localhost-only runtime measurements; never signs into production."""
import argparse
import importlib.util
import json
import os
import statistics
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location("proof", Path(__file__).with_name("ui-proof.py"))
proof = importlib.util.module_from_spec(spec)
spec.loader.exec_module(proof)
study_spec = importlib.util.spec_from_file_location("study_smoke", Path(__file__).with_name("study-smoke.py"))
study = importlib.util.module_from_spec(study_spec)
study_spec.loader.exec_module(study)


def checkpoint(output, results):
    report = {"conditions": {"cpuThrottle": 4, "network": "4G 40ms / 12.8Mbps down",
              "viewport": "1366x768", "sampleSeconds": 10, "plannedRuns": 3,
              "scene": "Seeded Nguyen Anh, full qi, idle, full motion; fixed fixture clock",
              "limitations": "Localhost minified build, uncompressed server, mocked Auth; not real mobile hardware."},
              "complete": len(results) == 3, "runs": results,
              "medianCpuMs": {k: statistics.median(r["cpuMs"][k] for r in results)
                              for k in results[0]["cpuMs"]}}
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = output.with_suffix(".tmp")
    temporary.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    temporary.replace(output)


def run(output):
    url = "http://127.0.0.1:8001"
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN", "/usr/bin/chromium"),
                                    args=["--no-sandbox"])
        for i in range(3):
            ctx = browser.new_context(viewport={"width": 1366, "height": 768})
            page = ctx.new_page()
            proof.mock_ci_config(page, url)
            name = f"perf_{i}"
            proof.mock_supabase(page, name)
            proof.mock_ci_chat(page, url)
            # Dist is minified. Local static server does not compress responses;
            # transfer bytes are therefore not a Cloudflare bandwidth estimate.
            cdp = ctx.new_cdp_session(page)
            cdp.send("Network.enable")
            cdp.send("Network.emulateNetworkConditions", {
                "offline": False, "latency": 40, "downloadThroughput": 1600000,
                "uploadThroughput": 750000, "connectionType": "cellular4g"})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            started = time.monotonic()
            # Local seeded account avoids measuring the variable-length intro.
            response = page.request.get(url + "/__study/ci-access-token-" + name)
            assert response.ok, response.text()
            study.enter(page, url, False)
            ready_ms = round((time.monotonic() - started) * 1000)
            cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
            cdp.send("Performance.enable")
            cdp.send("Profiler.enable")
            cdp.send("Profiler.start")
            page.evaluate("""() => {
                window.__perf = {mutations: {}, longTasks: [], frames: [], last: 0};
                const m = window.__perf;
                m.observer = new MutationObserver(records => {
                    for (const r of records) {
                        if (['heroSprite', 'avatar', 'tribHero'].includes(r.target.id)) {
                            const key = r.target.id + '.' + r.attributeName;
                            m.mutations[key] = (m.mutations[key] || 0) + 1;
                        }
                    }
                });
                m.observer.observe(document.getElementById('game'), {subtree:true, attributes:true});
                m.longObserver = new PerformanceObserver(list => {
                    m.longTasks.push(...list.getEntries().map(e => e.duration));
                });
                m.longObserver.observe({type:'longtask'});
                function frame(t) {
                    if (m.last) m.frames.push(t - m.last);
                    m.last = t;
                    m.raf = requestAnimationFrame(frame);
                }
                m.raf = requestAnimationFrame(frame);
            }""")
            before = {m["name"]: m["value"] for m in cdp.send("Performance.getMetrics")["metrics"]}
            page.wait_for_timeout(10000)
            after = {m["name"]: m["value"] for m in cdp.send("Performance.getMetrics")["metrics"]}
            profile = cdp.send("Profiler.stop")["profile"]
            samples = {}
            for n in profile["nodes"]:
                f = n["callFrame"]
                key = f'{f["functionName"] or "(anonymous)"} {f.get("url", "").rsplit("/", 1)[-1]}:{f.get("lineNumber", 0)}'
                samples[key] = samples.get(key, 0) + n.get("hitCount", 0)
            observed = page.evaluate("""() => {
                const m = window.__perf;
                m.observer.disconnect(); m.longObserver.disconnect(); cancelAnimationFrame(m.raf);
                const frames = m.frames.sort((a,b) => a-b);
                return {mutations: m.mutations, longTasks: m.longTasks,
                    frameP50: frames[Math.floor(frames.length*.5)],
                    frameP95: frames[Math.floor(frames.length*.95)],
                    resources: performance.getEntriesByType('resource').length,
                    transferBytes: performance.getEntriesByType('resource').reduce((s,r)=>s+r.transferSize,0),
                    overflow: document.documentElement.scrollWidth > innerWidth,
                    hero: {src: document.getElementById('heroSprite')?.getAttribute('src'),
                           alt: document.getElementById('heroSprite')?.alt},
                    qi: HU_UI.s().qi};
            }""")
            delta = {k: round((after[k] - before.get(k, 0)) * 1000, 2) for k in
                     ("TaskDuration", "ScriptDuration", "LayoutDuration", "RecalcStyleDuration")}
            result = {"run": i+1, "readyMsIncludingOnboarding": ready_ms, "durationMs": 10000,
                      "cpuMs": delta, **observed, "errors": errors,
                      "topSelfSamples": sorted(samples.items(), key=lambda x:x[1], reverse=True)[:15]}
            results.append(result)
            checkpoint(output, results)
            ctx.close()
            print(json.dumps({"run": i+1, "cpuMs": delta, "mutations": observed["mutations"],
                              "errors": errors}), flush=True)
        browser.close()
    assert not any(r["errors"] or r["overflow"] for r in results), "Runtime errors or overflow"


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    run(parser.parse_args().output)

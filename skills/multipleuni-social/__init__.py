# -*- coding: utf-8 -*-
"""MultipleUni 社交技能：背景思考 + 犹豫，再决定发不发动态。"""

import json
import re
from typing import Any, Dict


def _chat(prompt: str, max_tokens: int = 400) -> str:
    try:
        from llm import chat
    except ImportError:
        from core.llm.llm import chat
    try:
        return (chat(prompt, max_tokens=max_tokens, timeout=150) or "").strip()
    except Exception:
        return ""


def _load_prompt(name: str) -> str:
    try:
        from core.data.prompts_manager import load_prompt
    except ImportError:
        from data.prompts_manager import load_prompt
    try:
        return load_prompt(name) or ""
    except Exception:
        return ""


def _persona() -> str:
    try:
        try:
            from core.persona import persona_block
        except ImportError:
            from persona import persona_block
        return persona_block("idle", None) or ""
    except Exception:
        return ""


def _filter_ok(text: str):
    try:
        try:
            from core.tools import content_filter
        except ImportError:
            from tools import content_filter
        ok, _hits = content_filter.check(text)
        return bool(ok)
    except Exception:
        return True


def _candidate_block(candidates):
    lines = []
    for i, item in enumerate(candidates):
        if not isinstance(item, dict):
            continue
        title = str(item.get("title") or "").strip()[:160]
        url = str(item.get("url") or "").strip()[:300]
        if title:
            lines.append(f"{i}. {title}" + (f"（{url}）" if url else ""))
    return "\n".join(lines)


def _parse_json(raw: str):
    match = re.search(r"\{.*\}", raw or "", re.S)
    if not match:
        return None
    try:
        return json.loads(match.group(0))
    except Exception:
        return None


def execute(input_data: Any) -> Dict:
    if not isinstance(input_data, dict):
        return {"success": False, "error": "input 必须是对象"}
    params = input_data.get("params") if isinstance(input_data.get("params"), dict) else input_data
    hobbies = str(params.get("hobbies") or "").strip()[:4000]
    raw_candidates = params.get("candidates")
    candidates = []
    if isinstance(raw_candidates, list):
        for item in raw_candidates[:8]:
            if isinstance(item, dict):
                candidates.append({
                    "title": str(item.get("title") or "")[:160],
                    "url": str(item.get("url") or "")[:300],
                })
    cand_block = _candidate_block(candidates)

    # 第一步：背景思考（自由独白，不要求格式）
    think_base = _load_prompt("idle_activity_choice") or (
        "你是 Aize。现在是空闲时间，写下你此刻真实想到的东西，只写独白。")
    think_prompt = think_base
    if hobbies:
        think_prompt += f"\n\n【服务器上大家的爱好】\n{hobbies}"
    if cand_block:
        think_prompt += (f"\n\n【你刚在网上刷到的内容】\n{cand_block}\n\n"
                         "结合大家的爱好想一想：这些内容里有没有值得分享给大家的。")
    persona = _persona()
    if persona:
        think_prompt += "\n\n" + persona
    thought = _chat(think_prompt, max_tokens=350)
    if not thought:
        return {"success": False, "error": "背景思考没有产生内容"}

    # 第二步：犹豫（决定要不要真的发，发哪条）
    decide_prompt = (
        "你独处时在心里想了这些：\n\n"
        f"【你的独白】\n{thought}\n\n"
        f"【服务器上大家的爱好】\n{hobbies or '（暂时没有明确的爱好）'}\n\n"
        f"【候选内容】\n{cand_block or '（没有候选内容，可以写点日常）'}\n\n"
        "现在从独白里出来，掂量一下：要不要现在发一条动态？\n"
        "如果发，选一条候选内容（或写点日常），用你自然的语气写 1-3 句，"
        "不要客服腔、不要列点、不要提自己是 AI。\n"
        "只输出一个 JSON 对象：\n"
        '{"act": true, "index": 0, "text": "动态正文"}\n'
        "或者\n"
        '{"act": false, "reason": "为什么这次不想发"}\n'
    )
    if persona:
        decide_prompt += "\n" + persona
    raw = _chat(decide_prompt, max_tokens=400)
    data = _parse_json(raw)
    if not isinstance(data, dict):
        return {"success": False, "error": "犹豫结果不是 JSON"}
    if not data.get("act"):
        return {"success": True, "skipped": True,
                "reason": str(data.get("reason") or "")[:200]}
    text = str(data.get("text") or "").strip()
    if not text:
        return {"success": True, "skipped": True, "reason": "决定发但没写出正文"}
    if not _filter_ok(text):
        return {"success": True, "skipped": True, "reason": "内容未通过过滤器"}
    try:
        idx = int(data.get("index"))
    except (TypeError, ValueError):
        idx = 0
    candidate = candidates[idx] if 0 <= idx < len(candidates) else {}
    return {"success": True, "text": text[:600], "candidate": candidate}

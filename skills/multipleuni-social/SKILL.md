---
name: multipleuni-social
description: MultipleUni 服务器社交发言：读取服务器用户的爱好，走 Aize 自己的「背景思考 → 犹豫」流程，决定要不要发动态、发哪条候选内容。
metadata:
  category: social
  risk_level: low
  requires_approval: false
  version: 1.0.0
---

# MultipleUni Social

给 MultipleUni 门户的 Aize 自主社交使用。输入大家的爱好摘要和候选内容，先自由独白，再犹豫要不要发；决定发就写一条自然的动态。

## Input

```json
{"hobbies": "大家的爱好摘要", "candidates": [{"title": "...", "url": "..."}]}
```

## Output

```json
{"success": true, "text": "动态正文", "candidate": {"title": "...", "url": "..."}}
```

或

```json
{"success": true, "skipped": true, "reason": "这次不想发"}
```

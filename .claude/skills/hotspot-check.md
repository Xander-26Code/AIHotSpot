---
name: hotspot-check
description: Check current hot topics and trends across platforms
---

# Hotspot Check

Use this skill to quickly check what's trending right now.

## When to Use

- User asks "what's trending", "what's hot", "check hotspots"
- User wants to know current popular topics
- User mentions specific platforms (weibo/zhihu/twitter/reddit/github/hackernews)

## How It Works

1. Call the AIHotSpot API at `http://localhost:3000/api/hotspots`
2. Format the results in a readable terminal output
3. Optionally filter by platform, category, or search term

## API Reference

```
GET /api/hotspots?pageSize=5&sortBy=heatScore&sortOrder=desc
GET /api/hotspots?platform=weibo
GET /api/hotspots?search=AI
GET /api/trends
```

## Output Format

Present results as a table:
```
🔥 AIHotSpot — 当前热点

| 热度 | 平台   | 标题                            | 趋势  |
|------|--------|--------------------------------|-------|
| 98°  | 微博   | 中国足球队闯入世界杯16强        | 🚀↑   |
| 96°  | 微博   | Apple 发布 Vision Pro 3        | 🚀↑   |
| 94°  | Twitter| GPT-5 正式开源                  | 🚀↑   |
```

## Example Usage

```
/hotspot-check              → Show top 10 hot topics
/hotspot-check platform=github → Show GitHub trending
/hotspot-check search=AI     → Search for AI topics
```

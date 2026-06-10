---
name: hotspot-brief
description: Generate an AI-powered content brief for a hot topic
---

# Hotspot Brief

Generate a content creator brief for a specific hot topic using AI.

## When to Use

- User wants content ideas for a trending topic
- User asks "what should I write about this topic"
- User needs AI-generated angles, titles, and keywords

## How It Works

1. Fetch topic details from AIHotSpot API
2. Use OpenRouter AI to generate content brief
3. Present structured content plan

## API Reference

```
GET  /api/hotspots/[id]            → Get topic details
POST /api/hotspots/[id]/analysis   → Trigger AI content idea generation
     Body: { "type": "content_ideas" }
```

## Output Format

Present as a structured content plan:
```
💡 AI内容创作简报：{topic_title}

📊 话题数据
  热度：{heatScore}°  |  平台：{platform}  |  情绪：{sentiment}

✍️ 推荐角度
  1. {angle_1} — 难度：{difficulty}，预期传播度：{engagement}
  2. {angle_2} — 难度：{difficulty}，预期传播度：{engagement}

📝 标题建议
  - {title_suggestion_1}
  - {title_suggestion_2}

🏷️ 关键词：{keywords}

⏰ 最佳发布时间：{best_time}
```

## Example Usage

```
/hotspot-brief <topic_id>    → Generate full content brief
/hotspot-brief latest        → Brief for the hottest topic
```

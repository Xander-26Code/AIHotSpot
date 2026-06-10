---
name: hotspot-trends
description: Analyze hot topic trends and predict future trends
---

# Hotspot Trends

Analyze trend data and predict how hot topics will evolve.

## When to Use

- User asks about trend data, trend analysis
- User wants to know if a topic is rising or falling
- User wants trend predictions across platforms

## How It Works

1. Fetch trend data from AIHotSpot API
2. Analyze platform distribution and heat index changes
3. Optionally use AI to predict future trends

## API Reference

```
GET /api/trends                          → Get all trend data
GET /api/trends?platform=github          → Platform-specific trends
GET /api/trends?hours=48                 → Extended time range
POST /api/hotspots/[id]/analysis         → AI trend prediction
     Body: { "type": "prediction" }
```

## Output Format

```
📈 趋势分析报告

📊 整体趋势
  平均热度：{avgHeat}°  |  热点数：{count}  |  上升中：{surging}

🔥 平台分布
  微博：{count}个 | 知乎：{count}个 | Twitter：{count}个

📉 热度指数变化
  {sparkline or trend description}

🤖 AI预测
  未来24小时：{direction}
  预测峰值：{peakTime}
  建议：{advice}
```

## Example Usage

```
/hotspot-trends                    → Full trend report
/hotspot-trends platform=github    → GitHub trends only
/hotspot-trends predict <topic_id> → AI prediction for a topic
```

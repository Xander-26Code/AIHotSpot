import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "./generated/client";
import { generateMockTopics } from "../src/lib/mock-data";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

async function seed() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  try {
    await prisma.aIAnalysisLog.deleteMany();
    await prisma.alert.deleteMany();
    await prisma.hotTopic.deleteMany();
  } catch {
    // Tables may not exist yet — that's OK, push will create them
  }

  const mockTopics = generateMockTopics();
  console.log(`  Generating ${mockTopics.length} hot topics...`);

  for (const topic of mockTopics) {
    await prisma.hotTopic.create({
      data: {
        title: topic.title,
        summary: topic.summary,
        platform: topic.platform,
        url: topic.url,
        heatScore: topic.heatScore,
        heatHistory: JSON.stringify(topic.heatHistory),
        sentiment: topic.sentiment,
        category: topic.category,
        trendDirection: topic.trendDirection,
        aiContentIdeas: topic.aiContentIdeas
          ? JSON.stringify(topic.aiContentIdeas)
          : null,
      },
    });
  }

  // Create sample alerts
  await prisma.alert.create({
    data: {
      name: "AI话题预警",
      keyword: "AI",
      threshold: 80,
      type: "heat",
      enabled: true,
    },
  });

  await prisma.alert.create({
    data: {
      name: "负面舆情监控",
      threshold: 70,
      type: "sentiment",
      enabled: true,
    },
  });

  console.log("✅ Database seeded successfully!");
  console.log(`   ${mockTopics.length} topics created`);
  console.log("   2 sample alerts created");
}

seed()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

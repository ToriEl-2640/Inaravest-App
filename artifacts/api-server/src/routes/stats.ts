import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db, registriesTable, contributionsTable } from "@workspace/db";
import { GetPlatformStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats/platform", async (_req, res): Promise<void> => {
  const [registryAgg] = await db
    .select({ totalRegistries: sql<number>`count(*)::int` })
    .from(registriesTable);

  const [contributionAgg] = await db
    .select({
      totalAmountPooled: sql<string>`coalesce(sum(${contributionsTable.amount}), 0)`,
      totalContributions: sql<number>`count(*)::int`,
      totalContributors: sql<number>`count(distinct ${contributionsTable.contributorName})::int`,
    })
    .from(contributionsTable);

  const data = GetPlatformStatsResponse.parse({
    totalRegistries: registryAgg?.totalRegistries ?? 0,
    totalAmountPooled: Number(contributionAgg?.totalAmountPooled ?? 0),
    totalContributors: contributionAgg?.totalContributors ?? 0,
    totalContributions: contributionAgg?.totalContributions ?? 0,
  });

  res.json(data);
});

export default router;

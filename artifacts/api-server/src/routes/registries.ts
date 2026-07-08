import { Router, type IRouter } from "express";
import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { db, registriesTable, contributionsTable } from "@workspace/db";
import {
  CreateRegistryBody,
  UpdateRegistryHeader,
  UpdateRegistryBody,
  CreateContributionBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const suffix = randomUUID().slice(0, 6);
  return `${base || "registry"}-${suffix}`;
}

async function loadRegistryWithStats(slug: string) {
  const [registry] = await db
    .select()
    .from(registriesTable)
    .where(eq(registriesTable.slug, slug));

  if (!registry) return null;

  const [agg] = await db
    .select({
      currentAmount: sql<string>`coalesce(sum(${contributionsTable.amount}), 0)`,
      contributorCount: sql<number>`count(*)::int`,
    })
    .from(contributionsTable)
    .where(eq(contributionsTable.registryId, registry.id));

  return {
    id: registry.id,
    slug: registry.slug,
    occasion: registry.occasion,
    customOccasionLabel: registry.customOccasionLabel,
    title: registry.title,
    description: registry.description,
    goalAmount: Number(registry.goalAmount),
    currentAmount: Number(agg?.currentAmount ?? 0),
    investmentType: registry.investmentType,
    creatorName: registry.creatorName,
    contributorCount: agg?.contributorCount ?? 0,
    createdAt: registry.createdAt,
    editToken: registry.editToken,
  };
}

router.post("/registries", async (req, res): Promise<void> => {
  const parsed = CreateRegistryBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid registry input");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const editToken = randomUUID();
  const slug = slugify(parsed.data.title);

  const [registry] = await db
    .insert(registriesTable)
    .values({
      slug,
      editToken,
      occasion: parsed.data.occasion,
      customOccasionLabel: parsed.data.customOccasionLabel ?? null,
      title: parsed.data.title,
      description: parsed.data.description,
      goalAmount: String(parsed.data.goalAmount),
      investmentType: parsed.data.investmentType,
      creatorName: parsed.data.creatorName,
    })
    .returning();

  res.status(201).json({
    id: registry.id,
    slug: registry.slug,
    occasion: registry.occasion,
    customOccasionLabel: registry.customOccasionLabel,
    title: registry.title,
    description: registry.description,
    goalAmount: Number(registry.goalAmount),
    currentAmount: 0,
    investmentType: registry.investmentType,
    creatorName: registry.creatorName,
    contributorCount: 0,
    createdAt: registry.createdAt,
    editToken: registry.editToken,
  });
});

router.get("/registries/:slug", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.slug)
    ? req.params.slug[0]
    : req.params.slug;

  const full = await loadRegistryWithStats(raw);
  if (!full) {
    res.status(404).json({ error: "Registry not found" });
    return;
  }

  const { editToken: _editToken, ...publicView } = full;
  res.json(publicView);
});

router.patch("/registries/:slug", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.slug)
    ? req.params.slug[0]
    : req.params.slug;

  const headerParsed = UpdateRegistryHeader.safeParse({
    "X-Edit-Token": req.get("X-Edit-Token"),
  });
  if (!headerParsed.success) {
    res.status(403).json({ error: "Missing edit token" });
    return;
  }

  const bodyParsed = UpdateRegistryBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(registriesTable)
    .where(eq(registriesTable.slug, raw));

  if (!existing) {
    res.status(404).json({ error: "Registry not found" });
    return;
  }

  if (existing.editToken !== headerParsed.data["X-Edit-Token"]) {
    res.status(403).json({ error: "Invalid edit token" });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (bodyParsed.data.title !== undefined) updates.title = bodyParsed.data.title;
  if (bodyParsed.data.description !== undefined)
    updates.description = bodyParsed.data.description;
  if (bodyParsed.data.goalAmount !== undefined)
    updates.goalAmount = String(bodyParsed.data.goalAmount);
  if (bodyParsed.data.investmentType !== undefined)
    updates.investmentType = bodyParsed.data.investmentType;

  await db
    .update(registriesTable)
    .set(updates)
    .where(eq(registriesTable.id, existing.id));

  const full = await loadRegistryWithStats(raw);
  if (!full) {
    res.status(404).json({ error: "Registry not found" });
    return;
  }
  const { editToken: _editToken, ...publicView } = full;
  res.json(publicView);
});

router.get("/registries/:slug/manage", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.slug)
    ? req.params.slug[0]
    : req.params.slug;

  const headerParsed = UpdateRegistryHeader.safeParse({
    "X-Edit-Token": req.get("X-Edit-Token"),
  });
  if (!headerParsed.success) {
    res.status(403).json({ error: "Missing edit token" });
    return;
  }

  const full = await loadRegistryWithStats(raw);
  if (!full) {
    res.status(404).json({ error: "Registry not found" });
    return;
  }

  if (full.editToken !== headerParsed.data["X-Edit-Token"]) {
    res.status(403).json({ error: "Invalid edit token" });
    return;
  }

  const contributions = await db
    .select()
    .from(contributionsTable)
    .where(eq(contributionsTable.registryId, full.id))
    .orderBy(sql`${contributionsTable.createdAt} desc`);

  const { editToken: _editToken, ...publicView } = full;
  res.json({
    ...publicView,
    contributions: contributions.map((c) => ({
      id: c.id,
      registryId: c.registryId,
      contributorName: c.contributorName,
      amount: Number(c.amount),
      message: c.message,
      createdAt: c.createdAt,
    })),
  });
});

router.get(
  "/registries/:slug/contributions",
  async (req, res): Promise<void> => {
    const raw = Array.isArray(req.params.slug)
      ? req.params.slug[0]
      : req.params.slug;

    const [registry] = await db
      .select()
      .from(registriesTable)
      .where(eq(registriesTable.slug, raw));

    if (!registry) {
      res.status(404).json({ error: "Registry not found" });
      return;
    }

    const contributions = await db
      .select()
      .from(contributionsTable)
      .where(eq(contributionsTable.registryId, registry.id))
      .orderBy(sql`${contributionsTable.createdAt} desc`);

    res.json(
      contributions.map((c) => ({
        id: c.id,
        registryId: c.registryId,
        contributorName: c.contributorName,
        amount: Number(c.amount),
        message: c.message,
        createdAt: c.createdAt,
      })),
    );
  },
);

router.post(
  "/registries/:slug/contributions",
  async (req, res): Promise<void> => {
    const raw = Array.isArray(req.params.slug)
      ? req.params.slug[0]
      : req.params.slug;

    const parsed = CreateContributionBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [registry] = await db
      .select()
      .from(registriesTable)
      .where(eq(registriesTable.slug, raw));

    if (!registry) {
      res.status(404).json({ error: "Registry not found" });
      return;
    }

    const [contribution] = await db
      .insert(contributionsTable)
      .values({
        registryId: registry.id,
        contributorName: parsed.data.contributorName?.trim() || "Anonymous",
        amount: String(parsed.data.amount),
        message: parsed.data.message ?? null,
      })
      .returning();

    res.status(201).json({
      id: contribution.id,
      registryId: contribution.registryId,
      contributorName: contribution.contributorName,
      amount: Number(contribution.amount),
      message: contribution.message,
      createdAt: contribution.createdAt,
    });
  },
);

export default router;

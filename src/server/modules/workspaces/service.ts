import { and, eq, sql } from "drizzle-orm";

import { createDatabase } from "../../db";
import { member, organization } from "../../db/schema";
import { readRuntimeNumber } from "../../env";
import { DEFAULT_AI_MODEL_ID, getAiModelPolicy } from "../../../shared/ai-models";

type WorkspaceMembership = {
  organization: typeof organization.$inferSelect;
  role: string;
};

export function listWorkspaces(env: Env, userId: string) {
  return createDatabase(env)
    .select({ organization, role: member.role })
    .from(member)
    .innerJoin(organization, eq(organization.id, member.organizationId))
    .where(eq(member.userId, userId))
    .orderBy(
      sql`CASE ${member.role} WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END`,
      member.createdAt,
    );
}

export async function getWorkspaceMembership(env: Env, userId: string, organizationId: string) {
  const [workspace] = await createDatabase(env)
    .select({ organization, role: member.role })
    .from(member)
    .innerJoin(organization, eq(organization.id, member.organizationId))
    .where(and(eq(member.userId, userId), eq(member.organizationId, organizationId)))
    .limit(1);
  return workspace ?? null;
}

export async function resolveWorkspace(params: {
  env: Env;
  userId: string;
  userName: string;
  activeOrganizationId?: string | null;
}): Promise<WorkspaceMembership> {
  const database = createDatabase(params.env);

  if (params.activeOrganizationId) {
    const active = await getWorkspaceMembership(
      params.env,
      params.userId,
      params.activeOrganizationId,
    );
    if (active) return active;
  }

  const [existing] = await database
    .select({ organization, role: member.role })
    .from(member)
    .innerJoin(organization, eq(organization.id, member.organizationId))
    .where(eq(member.userId, params.userId))
    .orderBy(
      sql`CASE ${member.role} WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END`,
      member.createdAt,
    )
    .limit(1);
  if (existing) return existing;

  return createPersonalWorkspace(params);
}

async function createPersonalWorkspace(params: {
  env: Env;
  userId: string;
  userName: string;
}): Promise<WorkspaceMembership> {
  const organizationId = `org_${params.userId}`;
  const memberId = `member_${params.userId}`;
  const agentId = `agent_${params.userId}_research`;
  const freeCredits = Math.max(0, readRuntimeNumber(params.env, "FREE_CREDITS", 100));
  const modelPolicy =
    getAiModelPolicy(params.env.DEFAULT_AI_MODEL) ?? getAiModelPolicy(DEFAULT_AI_MODEL_ID);
  if (!modelPolicy) throw new Error("The default AI model catalog is empty");
  const messageCreditCost = Math.max(
    modelPolicy.minimumCreditCost,
    Math.floor(readRuntimeNumber(params.env, "MESSAGE_CREDIT_COST", modelPolicy.minimumCreditCost)),
  );
    const workspaceName = `Пространство — ${params.userName || "AI Мир"}`;
  const workspaceSlug = `personal-${params.userId.toLowerCase()}`;

  const starterTools = [
    {
      id: agentId,
      slug: "smart-chat",
      name: "Умный чат AI Мир",
      description: "Универсальный помощник для любых вопросов, идей, учёбы и повседневных задач.",
      prompt: "Ты — дружелюбный и умный универсальный ИИ-помощник платформы AI Мир. Отвечай на русском языке понятно, структурированно и с максимальной пользой для пользователя.",
      cost: messageCreditCost,
    },
    {
      id: `agent_photo_${params.userId}`,
      slug: "ai-photo",
      name: "ИИ Фото и Картинки",
      description: "Создание иллюстраций, логотипов, артов и идей для обработки фотографий по описанию.",
      prompt: "Ты — арт-директор и специалист по генерации изображений платформы AI Мир. Помогай пользователю создавать визуальные концепции, обрабатывать идеи для фото и составляй готовые детальные промпты.",
      cost: 5,
    },
    {
      id: `agent_video_${params.userId}`,
      slug: "ai-video",
      name: "ИИ Видео",
      description: "Создание концепций, цепляющих сценариев и раскадровок для видеороликов.",
      prompt: "Ты — креативный видеопродюсер и сценарист платформы AI Мир. Создавай увлекательные сценарии, раскадровки по кадрам и идеи для Reels, Shorts и YouTube.",
      cost: 15,
    },
    {
      id: `agent_trans_${params.userId}`,
      slug: "smart-translator",
      name: "Умный переводчик",
      description: "Точный и естественный перевод текстов на любые языки с сохранением смысла и стиля.",
      prompt: "Ты — профессиональный переводчик платформы AI Мир. Переводи тексты точно, естественно и с учётом культурного контекста. Если язык перевода не указан, переводи на русский (или с русского на английский).",
      cost: messageCreditCost,
    },
    {
      id: `agent_text_${params.userId}`,
      slug: "text-generator",
      name: "Тексты и Посты",
      description: "Написание постов, статей, резюме, писем и рекламных текстов в нужном стиле.",
      prompt: "Ты — профессиональный копирайтер и редактор платформы AI Мир. Пиши живые, грамотные и вовлекающие тексты на русском языке под задачу пользователя.",
      cost: messageCreditCost,
    },
    {
      id: `agent_files_${params.userId}`,
      slug: "file-assistant",
      name: "Помощник по файлам",
      description: "Анализ документов, конспекты, разбор задач и ответы по загруженным материалам.",
      prompt: "Ты — внимательный аналитик платформы AI Мир. Помогай разбирать тексты, документы и файлы: выделяй главное, составляй краткие выжимки и отвечай на вопросы.",
      cost: 3,
    },
  ];

  await params.env.DB.batch([
    params.env.DB.prepare(
      `INSERT OR IGNORE INTO organization (id, name, slug, createdAt, metadata)
       VALUES (?, ?, ?, unixepoch(), ?)`,
    ).bind(organizationId, workspaceName, workspaceSlug, JSON.stringify({ personal: true })),
    params.env.DB.prepare(
      `INSERT OR IGNORE INTO member (id, organizationId, userId, role, createdAt)
       VALUES (?, ?, ?, 'owner', unixepoch())`,
    ).bind(memberId, organizationId, params.userId),
    ...starterTools.map((tool) =>
      params.env.DB.prepare(
        `INSERT OR IGNORE INTO agent
         (id, organization_id, slug, name, description, system_prompt, model,
          credit_cost, status, visibility, created_by, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'live', 'workspace', ?, unixepoch(), unixepoch())`,
      ).bind(
        tool.id,
        organizationId,
        tool.slug,
        tool.name,
        tool.description,
        tool.prompt,
        modelPolicy.id,
        tool.cost,
        params.userId,
      ),
    ),
    params.env.DB.prepare(
      `INSERT OR IGNORE INTO credit_ledger
       (id, organization_id, delta, type, idempotency_key, description,
        reference_type, reference_id, created_at)
       VALUES (?, ?, ?, 'grant', 'signup-grant', 'Стартовые бонусы AI Мир',
        'workspace', ?, unixepoch())`,
    ).bind(`ledger_${params.userId}_signup`, organizationId, freeCredits, organizationId),
  ]);

  const database = createDatabase(params.env);
  const [created] = await database
    .select()
    .from(organization)
    .where(eq(organization.id, organizationId))
    .limit(1);
  if (!created) throw new Error("Failed to create personal workspace");
  return { organization: created, role: "owner" };
}

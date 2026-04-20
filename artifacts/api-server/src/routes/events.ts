import { Router, type IRouter } from "express";
import { eq, sql, and } from "drizzle-orm";
import { db, eventsTable, participantsTable } from "@workspace/db";
import {
  ListEventsQueryParams,
  CreateEventBody,
  GetEventParams,
  GetEventQueryParams,
  JoinEventParams,
  JoinEventBody,
  LeaveEventParams,
  LeaveEventBody,
  GetUserEventsParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function buildEventWithCount(telegramUserId?: string) {
  return db
    .select({
      id: eventsTable.id,
      title: eventsTable.title,
      activityType: eventsTable.activityType,
      description: eventsTable.description,
      date: eventsTable.date,
      time: eventsTable.time,
      address: eventsTable.address,
      district: eventsTable.district,
      metroStation: eventsTable.metroStation,
      walkingMinutes: eventsTable.walkingMinutes,
      latitude: eventsTable.latitude,
      longitude: eventsTable.longitude,
      maxParticipants: eventsTable.maxParticipants,
      createdByTelegramId: eventsTable.createdByTelegramId,
      createdAt: eventsTable.createdAt,
      participantCount: sql<number>`(SELECT COUNT(*) FROM participants WHERE participants.event_id = events.id)::int`,
      level: eventsTable.level,
    })
    .from(eventsTable);
}

router.get("/events", async (req, res): Promise<void> => {
  const parsed = ListEventsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { activityType, district, date, telegramUserId } = parsed.data;

  const conditions = [];
  if (activityType) conditions.push(eq(eventsTable.activityType, activityType));
  if (district) conditions.push(eq(eventsTable.district, district));
  if (date) conditions.push(eq(eventsTable.date, date));

  const query = conditions.length > 0
    ? buildEventWithCount(telegramUserId).where(and(...conditions))
    : buildEventWithCount(telegramUserId);

  const events = await query.orderBy(eventsTable.date, eventsTable.time);

  const result = await Promise.all(events.map(async (event) => {
    let isJoined = false;
    if (telegramUserId) {
      const participant = await db
        .select()
        .from(participantsTable)
        .where(and(
          eq(participantsTable.eventId, event.id),
          eq(participantsTable.telegramUserId, telegramUserId)
        ))
        .limit(1);
      isJoined = participant.length > 0;
    }
    return {
      ...event,
      maxParticipants: event.maxParticipants ?? null,
      isJoined,
      createdAt: event.createdAt.toISOString(),
    };
  }));

  res.json(result);
});

router.post("/events", async (req, res): Promise<void> => {
  const parsed = CreateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [event] = await db.insert(eventsTable).values(parsed.data).returning();

  res.status(201).json({
    ...event,
    maxParticipants: event.maxParticipants ?? null,
    participantCount: 0,
    isJoined: false,
    createdAt: event.createdAt.toISOString(),
  });
});

router.get("/events/:id", async (req, res): Promise<void> => {
  const params = GetEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const qp = GetEventQueryParams.safeParse(req.query);
  const telegramUserId = qp.success ? qp.data.telegramUserId : undefined;

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [event] = await buildEventWithCount(telegramUserId).where(eq(eventsTable.id, id));

  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  let isJoined = false;
  if (telegramUserId) {
    const participant = await db
      .select()
      .from(participantsTable)
      .where(and(
        eq(participantsTable.eventId, id),
        eq(participantsTable.telegramUserId, telegramUserId)
      ))
      .limit(1);
    isJoined = participant.length > 0;
  }

  res.json({
    ...event,
    maxParticipants: event.maxParticipants ?? null,
    isJoined,
    createdAt: event.createdAt.toISOString(),
  });
});

router.post("/events/:id/join", async (req, res): Promise<void> => {
  const params = JoinEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = JoinEventBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const existing = await db
    .select()
    .from(participantsTable)
    .where(and(
      eq(participantsTable.eventId, id),
      eq(participantsTable.telegramUserId, body.data.telegramUserId)
    ))
    .limit(1);

  if (existing.length > 0) {
    res.json({ success: true, message: "Already joined" });
    return;
  }

  await db.insert(participantsTable).values({
    eventId: id,
    telegramUserId: body.data.telegramUserId,
    telegramUsername: body.data.telegramUsername ?? null,
    telegramFirstName: body.data.telegramFirstName ?? null,
  });

  res.json({ success: true, message: "Joined successfully" });
});

router.post("/events/:id/leave", async (req, res): Promise<void> => {
  const params = LeaveEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = LeaveEventBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  await db
    .delete(participantsTable)
    .where(and(
      eq(participantsTable.eventId, id),
      eq(participantsTable.telegramUserId, body.data.telegramUserId)
    ));

  res.json({ success: true, message: "Left successfully" });
});

router.get("/users/:telegramUserId/events", async (req, res): Promise<void> => {
  const params = GetUserEventsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const telegramUserId = params.data.telegramUserId;

  const participations = await db
    .select({ eventId: participantsTable.eventId })
    .from(participantsTable)
    .where(eq(participantsTable.telegramUserId, telegramUserId));

  if (participations.length === 0) {
    res.json([]);
    return;
  }

  const eventIds = participations.map(p => p.eventId);

  const events = await db
    .select({
      id: eventsTable.id,
      title: eventsTable.title,
      activityType: eventsTable.activityType,
      description: eventsTable.description,
      date: eventsTable.date,
      time: eventsTable.time,
      address: eventsTable.address,
      district: eventsTable.district,
      metroStation: eventsTable.metroStation,
      walkingMinutes: eventsTable.walkingMinutes,
      latitude: eventsTable.latitude,
      longitude: eventsTable.longitude,
      maxParticipants: eventsTable.maxParticipants,
      createdByTelegramId: eventsTable.createdByTelegramId,
      createdAt: eventsTable.createdAt,
      participantCount: sql<number>`(SELECT COUNT(*) FROM participants WHERE participants.event_id = events.id)::int`,
    })
    .from(eventsTable)
    .where(sql`${eventsTable.id} = ANY(${sql.raw(`ARRAY[${eventIds.join(",")}]::int[]`)})`);

  const result = events.map(event => ({
    ...event,
    maxParticipants: event.maxParticipants ?? null,
    isJoined: true,
    createdAt: event.createdAt.toISOString(),
  }));

  res.json(result);
});

router.get("/activity-types", async (_req, res): Promise<void> => {
  const rows = await db.selectDistinct({ activityType: eventsTable.activityType }).from(eventsTable);
  res.json(rows.map(r => r.activityType));
});

router.get("/districts", async (_req, res): Promise<void> => {
  const rows = await db.selectDistinct({ district: eventsTable.district }).from(eventsTable);
  res.json(rows.map(r => r.district));
});

export default router;

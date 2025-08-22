import { players, categories, events, type Player, type InsertPlayer, type Category, type InsertCategory, type Event, type InsertEvent, type EventWithRelations, type PlayerWithScore } from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Players
  getPlayers(): Promise<Player[]>;
  getPlayer(id: string): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: string, player: Partial<InsertPlayer>): Promise<Player | undefined>;
  deletePlayer(id: string): Promise<boolean>;

  // Categories
  getCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;

  // Events
  getEvents(limit?: number, playerId?: string): Promise<EventWithRelations[]>;
  createEvent(event: InsertEvent): Promise<Event>;
  deleteEvent(id: string): Promise<boolean>;

  // Leaderboard
  getLeaderboard(): Promise<PlayerWithScore[]>;

  // Initialize default categories
  initializeDefaultCategories(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getPlayers(): Promise<Player[]> {
    return await db.select().from(players).orderBy(players.createdAt);
  }

  async getPlayer(id: string): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    return player || undefined;
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const [player] = await db
      .insert(players)
      .values(insertPlayer)
      .returning();
    return player;
  }

  async updatePlayer(id: string, insertPlayer: Partial<InsertPlayer>): Promise<Player | undefined> {
    const [player] = await db
      .update(players)
      .set(insertPlayer)
      .where(eq(players.id, id))
      .returning();
    return player || undefined;
  }

  async deletePlayer(id: string): Promise<boolean> {
    const result = await db.delete(players).where(eq(players.id, id));
    return result.rowCount > 0;
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.groupName, categories.points);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category || undefined;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values(insertCategory)
      .returning();
    return category;
  }

  async updateCategory(id: string, insertCategory: Partial<InsertCategory>): Promise<Category | undefined> {
    const [category] = await db
      .update(categories)
      .set(insertCategory)
      .where(eq(categories.id, id))
      .returning();
    return category || undefined;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id));
    return result.rowCount > 0;
  }

  async getEvents(limit?: number, playerId?: string): Promise<EventWithRelations[]> {
    let query = db.select({
      id: events.id,
      playerId: events.playerId,
      categoryId: events.categoryId,
      delta: events.delta,
      note: events.note,
      ts: events.ts,
      player: players,
      category: categories,
    })
    .from(events)
    .leftJoin(players, eq(events.playerId, players.id))
    .leftJoin(categories, eq(events.categoryId, categories.id))
    .orderBy(desc(events.ts));

    if (playerId) {
      query = query.where(eq(events.playerId, playerId));
    }

    if (limit) {
      query = query.limit(limit);
    }

    const results = await query;
    return results.map(row => ({
      ...row,
      player: row.player!,
      category: row.category!,
    }));
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db
      .insert(events)
      .values(insertEvent)
      .returning();
    return event;
  }

  async deleteEvent(id: string): Promise<boolean> {
    const result = await db.delete(events).where(eq(events.id, id));
    return result.rowCount > 0;
  }

  async getLeaderboard(): Promise<PlayerWithScore[]> {
    const results = await db.select({
      id: players.id,
      name: players.name,
      createdAt: players.createdAt,
      totalScore: sql<number>`COALESCE(SUM(${events.delta}), 0)`.as('total_score'),
      eventsCount: sql<number>`COUNT(${events.id})`.as('events_count'),
    })
    .from(players)
    .leftJoin(events, eq(players.id, events.playerId))
    .groupBy(players.id, players.name, players.createdAt)
    .orderBy(desc(sql`COALESCE(SUM(${events.delta}), 0)`));

    return results.map(row => ({
      ...row,
      totalScore: Number(row.totalScore),
      eventsCount: Number(row.eventsCount),
    }));
  }

  async initializeDefaultCategories(): Promise<void> {
    const existingCategories = await this.getCategories();
    if (existingCategories.length > 0) {
      return; // Already initialized
    }

    const defaultCategories: InsertCategory[] = [
      // Positive Interactions
      { name: "Number Asked", groupName: "Positive Interactions", points: 1 },
      { name: "Number Obtained", groupName: "Positive Interactions", points: 2 },
      { name: "Dating App Match", groupName: "Positive Interactions", points: 3 },
      { name: "First Date", groupName: "Positive Interactions", points: 5 },
      { name: "Kiss", groupName: "Positive Interactions", points: 10 },
      { name: "Mission Complete", groupName: "Positive Interactions", points: 20 },

      // Bonus Points
      { name: "Unexpected Win", groupName: "Bonus Points", points: 5 },
      { name: "Travel/Trip", groupName: "Bonus Points", points: 5 },
      { name: "Double Score", groupName: "Bonus Points", points: 10 },
      { name: "Plot Twist", groupName: "Bonus Points", points: 15 },

      // Penalties
      { name: "Friendzoned", groupName: "Penalties", points: -3 },
      { name: "Light Drunk", groupName: "Penalties", points: -3 },
      { name: "Epic Rejection", groupName: "Penalties", points: -5 },
      { name: "Fake Number", groupName: "Penalties", points: -5 },
      { name: "Night Ruined", groupName: "Penalties", points: -10 },
      { name: "Ex Won Back and Dumped", groupName: "Penalties", points: -10 },
      { name: "Epic Fail", groupName: "Penalties", points: -15 },
      { name: "Disaster Ruins Everyone's Night", groupName: "Penalties", points: -15 },
    ];

    for (const category of defaultCategories) {
      await this.createCategory(category);
    }
  }
}

export const storage = new DatabaseStorage();

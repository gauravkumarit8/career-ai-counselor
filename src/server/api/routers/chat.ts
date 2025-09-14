import { z } from "zod";
import { db } from "@/server/db";
import { chatSessions, messages } from "@/server/db/schema";
import { protectedProcedure, router } from "@/server/api/trpc";
import { and, eq, sql } from "drizzle-orm";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export const chatRouter = router({
  getSessions: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).nullish(),
        cursor: z.number().nullish(), // The cursor is the ID of the last session
      }),
    )
    .query(async ({ ctx, input }) => {
      const limit = input.limit ?? 10;
      const { cursor } = input;
      const items = await db.query.chatSessions.findMany({
        where: and(
          eq(chatSessions.userId, ctx.session.user.id),
          cursor ? sql`id < ${cursor}` : undefined,
        ),
        orderBy: (sessions, { desc }) => [desc(sessions.id)],
        limit: limit + 1,
      });

      let nextCursor: typeof cursor | undefined = undefined;
      if (items.length > limit) {
        const nextItem = items.pop();
        nextCursor = nextItem!.id;
      }
      return {
        items,
        nextCursor,
      };
    }),

  createSession: protectedProcedure
    .input(z.object({ title: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [newSession] = await db
        .insert(chatSessions)
        .values({ title: input.title, userId: ctx.session.user.id })
        .returning();
      return newSession;
    }),

  getMessages: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ ctx, input }) => {
      const session = await db.query.chatSessions.findFirst({
        where: and(
          eq(chatSessions.id, input.sessionId),
          eq(chatSessions.userId, ctx.session.user.id),
        ),
      });
      if (!session) throw new Error("Session not found or access denied");
      return db.query.messages.findMany({
        where: eq(messages.sessionId, input.sessionId),
        orderBy: (messages, { asc }) => [asc(messages.createdAt)],
      });
    }),

  deleteSession: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const session = await db.query.chatSessions.findFirst({
        where: and(
          eq(chatSessions.id, input.sessionId),
          eq(chatSessions.userId, ctx.session.user.id)
        ),
      });
      if (!session) throw new Error("Session not found or access denied");
      await db.delete(chatSessions).where(eq(chatSessions.id, input.sessionId));
      return { success: true };
    }),

  updateSessionTitle: protectedProcedure
    .input(z.object({ sessionId: z.number(), title: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const session = await db.query.chatSessions.findFirst({
        where: and(
          eq(chatSessions.id, input.sessionId),
          eq(chatSessions.userId, ctx.session.user.id)
        ),
      });
      if (!session) throw new Error("Session not found or access denied");
      await db
        .update(chatSessions)
        .set({ title: input.title })
        .where(eq(chatSessions.id, input.sessionId));
      return { success: true };
    }),

  sendMessage: protectedProcedure
    .input(z.object({ sessionId: z.number(), content: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const session = await db.query.chatSessions.findFirst({
        where: and(
          eq(chatSessions.id, input.sessionId),
          eq(chatSessions.userId, ctx.session.user.id),
        ),
      });
      if (!session) throw new Error("Session not found or access denied");

      await db.insert(messages).values({
        sessionId: input.sessionId,
        content: input.content,
        role: "user",
      });

      const { count } = (
        await db
          .select({ count: sql<number>`count(*)` })
          .from(messages)
          .where(and(eq(messages.sessionId, input.sessionId), eq(messages.role, "user")))
      )[0]!;
      
      if (count === 1) {
        const newTitle = input.content.substring(0, 30) + (input.content.length > 30 ? "..." : "");
        await db
          .update(chatSessions)
          .set({ title: newTitle })
          .where(eq(chatSessions.id, input.sessionId));
      }

      const history = await db.query.messages.findMany({
        where: eq(messages.sessionId, input.sessionId),
        orderBy: (messages, { asc }) => [asc(messages.createdAt)],
        limit: 10,
      });

      const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash-latest",
        systemInstruction:
          "You are a helpful and encouraging AI career counselor. Provide insightful and supportive advice to users seeking guidance on their professional journey.",
      });

      const chat = model.startChat({
        history: history.map((msg) => ({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }],
        })),
      });

      const result = await chat.sendMessage(input.content);
      const aiResponse = result.response.text();
      if (aiResponse) {
        await db.insert(messages).values({
          sessionId: input.sessionId,
          content: aiResponse,
          role: "assistant",
        });
      }

      return { success: true };
    }),
});
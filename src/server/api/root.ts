import { chatRouter } from "@/server/api/routers/chat"; // 1. Import the new router
import { publicProcedure, router } from "@/server/api/trpc";

export const appRouter = router({
  // 2. Add the chat router to the appRouter
  chat: chatRouter, 
  
  // You can keep the healthcheck or remove it
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', message: 'Hello from tRPC!' };
  }),
});

export type AppRouter = typeof appRouter;
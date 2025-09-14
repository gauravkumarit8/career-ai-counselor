import { type inferRouterOutputs } from "@trpc/server";
import { type AppRouter } from "@/server/api/root";

// This exports the type definition of your API's output shapes
export type RouterOutputs = inferRouterOutputs<AppRouter>;
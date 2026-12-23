import { createFileRoute } from "@tanstack/react-router";
import { sql } from "drizzle-orm";
import { db } from "~/server/db.server";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: () => {
        db.get(sql`select 1`);
        return new Response("ok");
      },
    },
  },
});

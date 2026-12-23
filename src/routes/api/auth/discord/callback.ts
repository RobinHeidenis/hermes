import { createFileRoute } from "@tanstack/react-router";
import { finishDiscordLogin } from "~/server/discord.server";

export const Route = createFileRoute("/api/auth/discord/callback")({
  server: { handlers: { GET: ({ request }) => finishDiscordLogin(request) } },
});

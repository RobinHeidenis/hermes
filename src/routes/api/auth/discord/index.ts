import { createFileRoute } from "@tanstack/react-router";
import { startDiscordLogin } from "~/server/discord.server";

export const Route = createFileRoute("/api/auth/discord/")({
  server: { handlers: { GET: ({ request }) => startDiscordLogin(request) } },
});

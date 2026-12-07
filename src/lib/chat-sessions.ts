import "server-only";
import { prisma } from "@/lib/prisma";

/**
 * Open chat sessions kept in memory, so a visitor's message does not wait on a
 * database lookup that costs about two seconds from this server (Boston) to
 * the database (Singapore).
 *
 * Safe because every change to a session's status happens in this process -
 * the visitor's hand-off in the chat route, and join, reply and close in the
 * admin chat actions - and each of those calls forgetChat. Entries also expire
 * after ten minutes as a backstop.
 */
type Cached = { id: string; token: string; status: string; closedAt: Date | null; pageUrl: string };

const TTL_MS = 10 * 60_000;
const byToken = new Map<string, { at: number; session: Cached }>();

export async function findChat(token: string): Promise<Cached | null> {
  const hit = byToken.get(token);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.session;

  const session = await prisma.chatSession.findUnique({
    where: { token },
    select: { id: true, token: true, status: true, closedAt: true, pageUrl: true },
  });
  if (session) byToken.set(token, { at: Date.now(), session });
  if (byToken.size > 2000) {
    for (const [k, v] of byToken) if (Date.now() - v.at > TTL_MS) byToken.delete(k);
  }
  return session;
}

export function rememberChat(session: Cached) {
  byToken.set(session.token, { at: Date.now(), session });
}

/** Drop a session after its status changed, so the next message reads it fresh. */
export function forgetChat(id: string) {
  for (const [token, entry] of byToken) if (entry.session.id === id) byToken.delete(token);
}

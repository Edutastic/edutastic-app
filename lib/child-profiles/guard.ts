import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../auth";
import { prisma } from "../prisma";

/**
 * Parents cannot play: every play area needs at least one child profile.
 * Call this on the server. Without a session it sends the visitor to /login,
 * without any child profile it sends them to /account to create one.
 */
export async function requireChildProfile(): Promise<void> {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/login");
  }

  const parentAccount = await prisma.parentAccount.findUnique({
    where: { authUserId: session.user.id },
    select: { _count: { select: { childProfiles: true } } },
  });

  if (!parentAccount || parentAccount._count.childProfiles === 0) {
    redirect("/account");
  }
}

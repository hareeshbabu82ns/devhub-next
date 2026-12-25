import { auth } from "@/lib/auth";

/** The signed-in user; throws when there is none. For server actions. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  return session.user;
}

/** The signed-in administrator; throws for everyone else. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new Error("Admin access required");
  return user;
}

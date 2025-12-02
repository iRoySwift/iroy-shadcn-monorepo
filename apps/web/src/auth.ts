import { AuthOptions, Session } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { JWT } from "next-auth/jwt";
import { getAdminByEmail } from "@/server/auth/users";
import { verifyPassword } from "@/server/auth/password";
import { ensureDbSession } from "@/server/auth/session";

type MinimalUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  roleId?: string;
  roleKey?: string;
  roleName?: string | null;
  roleIsSystem?: boolean;
  status?: "active" | "disabled";
};

const auth: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { type: "text" },
        password: { type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.toString().toLowerCase().trim();
        const password = credentials?.password?.toString() ?? "";
        if (!email || !password) return null;

        const user = await getAdminByEmail(email);
        if (!user || user.status === "disabled") return null;
        // 普通用户不能登录后台
        if (user.roleKey === "user") return null;

        const ok = await verifyPassword(password, user.passwordHash);
        if (!ok) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          roleId: user.roleId,
          roleKey: user.roleKey,
          roleName: user.roleName,
          roleIsSystem: user.roleIsSystem,
          status: user.status,
        };
      },
    }),
  ],

  // Use JWT sessions so we can store custom fields in the token
  session: { strategy: "jwt" },

  // Secret used to sign the JWTs. Set NEXTAUTH_SECRET in env.
  secret: process.env.NEXTAUTH_SECRET,

  callbacks: {
    // Persist minimal user info into the JWT on first sign in
    async jwt({
      token,
      user,
    }: {
      token: JWT & {
        adminSessionId?: string;
        adminSessionExpires?: string;
        error?: string;
      };
      user?: MinimalUser | null;
    }) {
      // If previous cycle marked an error, stop trying to touch DB to avoid repeated failures.
      if (token.error) {
        return token;
      }

      try {
        if (user) {
          // Only add minimal, non-sensitive fields.
          token.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            roleId: user.roleId,
            roleKey: user.roleKey,
            roleName: user.roleName,
            roleIsSystem: user.roleIsSystem,
            status: user.status,
          };
          const { sessionToken, expiresAt } = await ensureDbSession(
            user.id,
            token.adminSessionId
          );
          token.adminSessionId = sessionToken;
          token.adminSessionExpires = expiresAt.toISOString();
          token.error = undefined;
        } else if (token.adminSessionId) {
          // refresh expiry for existing session token
          const { expiresAt } = await ensureDbSession(
            (token.user as MinimalUser | undefined)?.id ?? "",
            token.adminSessionId
          );
          token.adminSessionExpires = expiresAt.toISOString();
          token.error = undefined;
        }
      } catch (error) {
        console.warn("ensureDbSession failed, marking session invalid", error);
        token.adminSessionId = undefined;
        token.adminSessionExpires = undefined;
        token.user = undefined;
        token.error = "SessionError";
      }
      return token;
    },

    // Expose token.user on the session object returned to the client
    async session({
      session,
      token,
    }: {
      session: Session;
      token: JWT & {
        user?: MinimalUser;
        adminSessionId?: string;
        adminSessionExpires?: string;
        error?: string;
      };
    }) {
      if (token.user) {
        session.user = token.user;
      }
      if (token.adminSessionId) {
        // no DB check here; assumes ensureDbSession kept it valid
        (
          session as Session & {
            adminSession?: { id: string; expiresAt?: string };
          }
        ).adminSession = {
          id: token.adminSessionId,
          expiresAt: token.adminSessionExpires,
        };
      }
      if (token.error) {
        (session as Session & { error?: string }).error = token.error;
      }
      return session;
    },
  },
};

export default auth;

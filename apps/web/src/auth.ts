import { AuthOptions, Session } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { JWT } from "next-auth/jwt";

type MinimalUser = {
  id: string;
  name?: string | null;
  email?: string | null;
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
        if (
          credentials?.email === "admin@example.com" &&
          credentials.password === "admin"
        ) {
          return { id: "1", name: "Admin", email: credentials.email };
        }

        return null;
      },
    }),
  ],

  // Use JWT sessions so we can store custom fields in the token
  session: { strategy: "jwt" },

  // Secret used to sign the JWTs. Set NEXTAUTH_SECRET in env.
  secret: process.env.NEXTAUTH_SECRET,

  callbacks: {
    // Persist minimal user info into the JWT on first sign in
    async jwt({ token, user }: { token: JWT; user?: MinimalUser | null }) {
      if (user) {
        // Only add minimal, non-sensitive fields.
        token.user = {
          id: user.id,
          name: user.name,
          email: user.email,
        };
      }
      return token;
    },

    // Expose token.user on the session object returned to the client
    async session({
      session,
      token,
    }: {
      session: Session;
      token: JWT & { user?: MinimalUser };
    }) {
      if (token.user && session.user) {
        session.user = token.user;
      }
      return session;
    },
  },
};

export default auth;

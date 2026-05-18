import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  trustHost: true,
  providers: [], // Cấu hình providers sẽ được thêm ở auth.ts để tránh lỗi Edge Runtime
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        // @ts-expect-error -> extend next-auth types
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      // @ts-expect-error -> extend next-auth types
      session.user.role = token.role;
      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
} satisfies NextAuthConfig;

import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/api/auth/signin",
  },
  callbacks: {
    authorized: ({ token }) => {
      console.log("middleware running", token);
      return !!token;
    },
  },
});

export const config = {
  // matcher: [
  //   "/evidence_hub/:path*",  
  //   "/assessments/:path*",  
  // ],
  matcher: ["/((?!api|_next|.*\\..*).*)"]
};
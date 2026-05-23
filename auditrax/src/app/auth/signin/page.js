import { redirect } from "next/navigation";

export default function SignInPage({ searchParams }) {
  const callbackUrl = searchParams?.callbackUrl;
  const redirectParam = callbackUrl ? `?redirect=${encodeURIComponent(callbackUrl)}` : "";

  redirect(`/login${redirectParam}`);
}

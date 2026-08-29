import { redirect } from "next/navigation";

// The root path has no page of its own — send people to the dashboard. When
// unauthenticated, middleware intercepts this first and redirects to /login.
export default function Home() {
  redirect("/dashboard");
}

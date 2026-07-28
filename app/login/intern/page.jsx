import AuthForm from "@/components/AuthForm";
export const metadata = { title: "Intern sign-in — Orbit" };
export default function InternLogin() {
  return <AuthForm mode="login" role="INTERN" />;
}

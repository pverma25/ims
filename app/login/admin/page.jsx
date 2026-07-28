import AuthForm from "@/components/AuthForm";
export const metadata = { title: "Admin sign-in — Orbit" };
export default function AdminLogin() {
  return <AuthForm mode="login" role="ADMIN" />;
}

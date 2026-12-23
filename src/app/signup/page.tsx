import AuthForm from "@/components/AuthForm";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <AuthForm mode="signup" />
    </main>
  );
}
import { LoginForm } from "./login-form";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string; message?: string };
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-page px-4">
      <LoginForm error={searchParams.error} message={searchParams.message} />
    </div>
  );
}

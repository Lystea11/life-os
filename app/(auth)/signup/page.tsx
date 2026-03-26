import { SignupForm } from "./signup-form";

export default function SignupPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-page px-4">
      <SignupForm error={searchParams.error} />
    </div>
  );
}

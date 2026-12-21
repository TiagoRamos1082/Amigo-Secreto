import AuthShell from "@/features/auth/components/auth-shell";
import ResetPasswordForm from "@/features/auth/components/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Redefinir senha"
      description="Escolha uma nova senha para sua conta e confirme nos campos abaixo."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}

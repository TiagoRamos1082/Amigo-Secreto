import AuthShell from "@/features/auth/components/auth-shell";
import ForgotPasswordForm from "@/features/auth/components/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Esqueci a senha"
      description="Informe o e-mail da sua conta para solicitar um link de recuperação."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}

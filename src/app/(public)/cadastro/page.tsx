import AuthShell from "@/features/auth/components/auth-shell";
import SignupForm from "@/features/auth/components/signup-form";

export default function CadastroPage() {
  return (
    <AuthShell title="Criar conta" description="Crie sua conta para organizar seu amigo secreto.">
      <SignupForm />
    </AuthShell>
  );
}

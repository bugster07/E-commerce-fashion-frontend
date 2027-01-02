import PageShell from "../../../components/shared/PageShell";
import ApiForm from "../../../components/shared/ApiForm";

const fields = [["first_name", "First name"], ["last_name", "Last name"], ["email", "Email", "email"], ["phone", "Phone", "tel"], ["password", "Password", "password"], ["password2", "Confirm password", "password"]];

export default function Page() {
  return (
    <PageShell title="Create your business account" intro="Register first, then verify your email.">
      <ApiForm fields={fields} path="accounts/register/" submitLabel="Create account" success="Account created. Verify your email next." authenticated={false} />
    </PageShell>
  );
}

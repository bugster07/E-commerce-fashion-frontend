import PageShell from "../../../components/shared/PageShell";
import ApiForm from "../../../components/shared/ApiForm";

const fields = [["email", "Email", "email"], ["otp", "Verification code"]];

export default function Page() {
  return (
    <PageShell title="Verify your email" intro="Enter the code sent to your email.">
      <ApiForm fields={fields} path="accounts/verify-email/" submitLabel="Verify" success="Email verified." authenticated={false} />
    </PageShell>
  );
}

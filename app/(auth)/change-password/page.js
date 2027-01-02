import PageShell from "../../../components/shared/PageShell";
import ApiForm from "../../../components/shared/ApiForm";

const fields = [["old_password", "Current password", "password"], ["new_password", "New password", "password"], ["new_password_confirm", "Confirm new password", "password"]];

export default function Page() {
  return (
    <PageShell title="Change password" intro="Use a strong password you do not use elsewhere.">
      <ApiForm fields={fields} path="accounts/change-password/" submitLabel="Change password" success="Password changed." authenticated={true} />
    </PageShell>
  );
}

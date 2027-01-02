import PageShell from "../../../components/shared/PageShell";
import { WorkspaceSwitcher } from "../../../components/shared/Access";

export default function Page() {
  return (
    <PageShell title="Switch workspace" intro="The list appears when your account belongs to more than one workspace.">
      <WorkspaceSwitcher />
    </PageShell>
  );
}

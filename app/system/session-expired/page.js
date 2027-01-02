import SystemState from "../../../components/shared/SystemState";

export default function Page() {
  return <SystemState title="Session expired" message="Please log in again to continue." href="/login" action="Log in" />;
}

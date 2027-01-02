import { Guard } from "../../../components/shared/Access";

export default function Layout({ children }) {
  return <Guard mode="multi">{children}</Guard>;
}

import { identity } from "@/lib/security";
import { Dashboard } from "./ui";
export const metadata = {
  title: "Staff dashboard",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  return (
    <div className="pagehead wrap admin">
      <Dashboard signedIn={!!(await identity())} />
    </div>
  );
}

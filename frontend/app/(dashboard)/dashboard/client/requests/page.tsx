import { redirect } from "next/navigation";

export default function ClientRequestsPage() {
  redirect("/dashboard/client/projects");
}

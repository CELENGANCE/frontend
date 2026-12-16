import { redirect } from "next/navigation";

export default function AdminOnlyRedirect() {
  redirect("/admin");
}

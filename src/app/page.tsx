import { redirect } from "next/navigation";
import { getSesion } from "@/lib/session";

export default async function Home() {
  const sesion = await getSesion();
  if (!sesion) redirect("/login");
  redirect(sesion.role === "admin" ? "/admin" : "/dashboard");
}

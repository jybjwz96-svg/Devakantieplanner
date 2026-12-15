import { redirect } from "next/navigation";

/** Er is geen inlog: "Account" is opgegaan in Mijn vakanties. Oude links blijven werken. */
export default function Account() {
  redirect("/mijn-vakanties");
}

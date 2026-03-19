import { redirect } from "next/navigation"

// Redirect root "/" → "/panorama-mar" as the default urbanization
export default function RootPage() {
  redirect("/panorama-mar")
}

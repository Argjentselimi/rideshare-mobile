import { getServerSession } from "next-auth";
import Njoftimet from "@/components/Njoftimet";
import { authOptions } from "@/lib/auth";

export default async function NjoftimetAktive() {
  try {
    const aktiv = Boolean((await getServerSession(authOptions))?.user?.id);
    return aktiv ? <Njoftimet fillimisht={[]} aktiv /> : null;
  } catch {
    // Keep public pages available if auth is unavailable.
    return null;
  }
}

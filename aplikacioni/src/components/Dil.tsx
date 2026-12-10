"use client";

import { signOut } from "next-auth/react";

export default function Dil() {
  return <button onClick={() => signOut({ callbackUrl: "/panel" })}>Dil</button>;
}

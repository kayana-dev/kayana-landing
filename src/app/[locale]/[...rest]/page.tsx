import { notFound } from "next/navigation";

// Unknown paths would otherwise miss [locale]/not-found.tsx and show Next's default 404
export default function CatchAll() {
  notFound();
}

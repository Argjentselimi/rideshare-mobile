import Dil from "@/components/Dil";

export default function Hyrja({ brenda }: { brenda: boolean }) {
  return brenda ? (
    <Dil />
  ) : (
    <a className="action" href="/api/auth/signin/github?callbackUrl=%2Fpanel">
      Hyr me GitHub
    </a>
  );
}

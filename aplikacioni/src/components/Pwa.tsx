export default function Pwa() {
  return (
    <>
      <aside className="offline-notice">
      <a href="/offline.html">Lista për lexim pa internet</a>
      <p>Kopja e ruajtur mund të jetë e vjetruar. Këtu nuk konfirmohen rezervime.</p>
      </aside>
      <script defer src="/register-sw.js" />
    </>
  );
}

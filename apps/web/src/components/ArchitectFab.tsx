export function ArchitectFab({
  active,
  onClick,
}: {
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" className={`architect-fab ${active ? "is-active" : ""}`} onClick={onClick}>
      <span className="golden-feather-button__icon" />
      <span>{active ? "إغلاق لوحة المعماري" : "فتح لوحة المعماري"}</span>
    </button>
  );
}

import "../../../styles/FlyoutHeader.css";

export default function FlyoutHeader({ icon, title, onClose }) {
  return (
    <header className="flyout-header">
      <div className="flyout-header-left">
        {icon && <i className={`flyout-icon ${icon}`} />}
        <strong className="flyout-title">{title}</strong>
      </div>

      <button className="flyout-close" onClick={onClose} aria-label="Close">
        ✕
      </button>
    </header>
  );
}

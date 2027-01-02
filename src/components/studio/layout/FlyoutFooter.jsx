import ConfirmButton from "../../ConfirmButton";
import "../../../styles/FlyoutFooter.css";

export default function FlyoutFooter({ isSaved, isUnsaved, canSave, onSave, onUndo }) {
  return (
    <footer className="flyout-footer">
      <span className="tool-status">
        {isUnsaved ? "Not saved yet" : isSaved ? "Saved. The AI reads this." : "Nothing written yet"}
      </span>
      {isUnsaved && (
        <ConfirmButton className="flyout-undo-btn" question={isSaved ? "Undo changes?" : "Clear it all?"} onConfirm={onUndo}>
          {isSaved ? "Undo" : "Clear"}
        </ConfirmButton>
      )}
      <button className="flyout-insert-btn" onClick={onSave} disabled={!canSave}>
        Save form
      </button>
    </footer>
  );
}

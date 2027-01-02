import { useEffect, useState } from "react";

/** A button that asks once more before it does something that can't be undone. */
export default function ConfirmButton({ children, question, onConfirm, className }) {
  const [isAsking, setIsAsking] = useState(false);

  useEffect(() => {
    if (!isAsking) return;
    const timer = setTimeout(() => setIsAsking(false), 5000);
    return () => clearTimeout(timer);
  }, [isAsking]);

  const press = () => {
    if (isAsking) onConfirm();
    setIsAsking(!isAsking);
  };

  return (
    <button type="button" className={`${className} ${isAsking ? "asking" : ""}`} onClick={press}>
      {isAsking ? question : children}
    </button>
  );
}

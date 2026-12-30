import "../../styles/AccessGate.css";

const LimitedMask = ({ children }) => {
  return (
    <div className="limited-mask">
      {children}
      <div className="fade-overlay" />
    </div>
  );
};

export default LimitedMask;

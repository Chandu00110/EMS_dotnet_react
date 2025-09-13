import React,{useEffect} from 'react'

const AlertMessage = ({ message, type, onClose }) => {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000); // auto-close after 5s
      return () => clearTimeout(timer);
    }
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div
      className={`toast align-items-center text-bg-${type} border-0 show position-fixed top-0 end-0 m-3`}
      role="alert"
      style={{ zIndex: 1055, minWidth: "250px" }}
    >
      <div className="d-flex">
        <div className="toast-body">{message}</div>
        <button
          type="button"
          className="btn-close btn-close-white me-2 m-auto"
          onClick={onClose}
        ></button>
      </div>
    </div>
  );
}

export default AlertMessage;
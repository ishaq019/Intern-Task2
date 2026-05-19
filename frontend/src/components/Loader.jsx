
import React from "react";

export default function Loader({ text = "Loading..." }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <div className="loader-text">{text}</div>
    </div>
  );
}

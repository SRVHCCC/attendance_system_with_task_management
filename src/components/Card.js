import React from "react";

export default function Card({ title, children, className }) {
  return (
    <div className={`bg-white shadow rounded-lg p-4 ${className}`}>
      <h3 className="font-semibold mb-2">{title}</h3>
      {children}
    </div>
  );
}
"use client";
import { IoClose } from "react-icons/io5";

const Modal = ({ isOpen, onClose, title, children, size = "md" }) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: "w-[400px]",
    md: "w-[500px]",
    lg: "w-[700px]",
    xl: "w-[900px]"
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className={`bg-white rounded-xl shadow-lg ${sizeClasses[size]} p-6 relative`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>

          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500"
          >
            <IoClose size={22} />
          </button>
        </div>

        {/* Content */}
        <div className="text-gray-600">{children}</div>
      </div>
    </div>
  );
};

export default Modal;

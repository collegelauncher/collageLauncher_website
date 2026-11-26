import { useCollegeNotifications } from "../../hooks/useCollegeNotifications";

const MarkAllReadButton = ({ onClick, disabled = false }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-3 py-1 text-sm font-medium transition-colors 
        ${disabled 
          ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
          : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
        }
        rounded`}
    >
      Mark All as Read
    </button>
  );
};

export default MarkAllReadButton;
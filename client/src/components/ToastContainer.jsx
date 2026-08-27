import { useContext } from "react";
import { NotificationContext } from "../context/NotificationContext";

const ToastContainer = ({ onToastClick }) => {
  const { toasts, dismissToast } = useContext(NotificationContext);

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-3 w-[92%] sm:w-80">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => {
            onToastClick(t.senderId);
            dismissToast(t.id);
          }}
          className="bg-[#202c33] border border-[#2a3942] rounded-xl p-4 shadow-2xl cursor-pointer
                     animate-[slideIn_0.3s_ease-out] hover:bg-[#2a3942] transition flex gap-3 items-start"
        >
          <div className="w-10 h-10 shrink-0 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white">
            {t.senderName?.[0]?.toUpperCase() || "?"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{t.senderName}</p>
            <p className="text-xs text-gray-400 truncate">{t.text}</p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              dismissToast(t.id);
            }}
            className="text-gray-500 hover:text-gray-300 text-sm shrink-0"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
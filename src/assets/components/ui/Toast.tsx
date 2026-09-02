import "./Toast.css";

type ToastProps = {
  show: boolean;
  message: string;
  type?: "success" | "error" | "warning" | "info";
};

export default function Toast({
  show,
  message,
  type = "success",
}: ToastProps) {
  if (!show) {
    return null;
  }

  let icon = "🎉";

  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("delete")) {
    icon = "🗑";
  } else if (lowerMessage.includes("update")) {
    icon = "✏";
  } else if (lowerMessage.includes("customer")) {
    icon = "👤";
  } else if (lowerMessage.includes("visa")) {
    icon = "🛂";
  } else if (lowerMessage.includes("report")) {
    icon = "📄";
  } else if (
    lowerMessage.includes("error") ||
    lowerMessage.includes("failed")
  ) {
    icon = "⚠";
  } else if (
    lowerMessage.includes("success") ||
    lowerMessage.includes("saved")
  ) {
    icon = "✅";
  }

  return (
    <div className={`toast-box ${type}`}>
      <span className="toast-icon">{icon}</span>

      <span className="toast-message">
        {message}
      </span>
    </div>
  );
}
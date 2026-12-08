export const getDeadlineStyle = (deadline: string) => {
  const diffDays = Math.ceil(
    (new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays < 0) {
    return "text-red-700 bg-red-100 border-red-200"; // Passed
  }
  if (diffDays <= 3) {
    return "text-amber-700 bg-amber-100 border-amber-200"; // Close (within 3 days)
  }
  return "text-gray-600 bg-gray-100 border-gray-200"; // Normal
};

export const formatDateTime = (value: string): string | null => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};
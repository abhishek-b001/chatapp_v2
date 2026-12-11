const formatTimeIST = (isoString) => {
  if (!isoString) return "";

  return new Date(isoString).toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

export default formatTimeIST;

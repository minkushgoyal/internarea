const getIstParts = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour12: false,
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(new Date());

  return {
    hour: Number(parts.find((part) => part.type === "hour")?.value || 0),
    minute: Number(parts.find((part) => part.type === "minute")?.value || 0),
  };
};

const isWithinIstWindow = (startHour, endHour) => {
  const { hour, minute } = getIstParts();
  const currentMinutes = hour * 60 + minute;
  return currentMinutes >= startHour * 60 && currentMinutes < endHour * 60;
};

const getStartOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

module.exports = {
  getIstParts,
  getStartOfToday,
  isWithinIstWindow,
};

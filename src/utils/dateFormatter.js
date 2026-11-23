const dateFormatter = (date) => {
  if (!date) return null;

  const formatted = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date));

  return `${formatted} WIB`;
};

module.exports = dateFormatter;
const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const time = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export const formatDateTime = (iso: string): string => {
  const date = new Date(iso);
  return `${dayMonth.format(date)}, ${time.format(date)}`;
};

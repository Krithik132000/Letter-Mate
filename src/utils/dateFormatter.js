export const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-IN',{day:'2-digit',month:'2-digit',year:'numeric'}).format(date);
};

export const inclusiveDays = (start,end) => {
  if (!start || !end) return '';
  const diff=(new Date(end)-new Date(start))/86400000;
  return diff>=0 ? Math.floor(diff)+1 : '';
};

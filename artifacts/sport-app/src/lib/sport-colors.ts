export const getSportColor = (activityType: string) => {
  const type = activityType.toLowerCase();
  if (type.includes('футбол')) return 'bg-green-500 text-white';
  if (type.includes('баскетбол')) return 'bg-orange-500 text-white';
  if (type.includes('волейбол')) return 'bg-amber-600 text-white';
  if (type.includes('бег') || type.includes('run')) return 'bg-blue-400 text-white';
  if (type.includes('йога') || type.includes('yoga')) return 'bg-purple-400 text-white';
  if (type.includes('теннис')) return 'bg-yellow-400 text-black';
  return 'bg-primary text-primary-foreground';
};

export const getSportBorder = (activityType: string) => {
  const type = activityType.toLowerCase();
  if (type.includes('футбол')) return 'border-l-green-500';
  if (type.includes('баскетбол')) return 'border-l-orange-500';
  if (type.includes('волейбол')) return 'border-l-amber-600';
  if (type.includes('бег') || type.includes('run')) return 'border-l-blue-400';
  if (type.includes('йога') || type.includes('yoga')) return 'border-l-purple-400';
  if (type.includes('теннис')) return 'border-l-yellow-400';
  return 'border-l-primary';
};

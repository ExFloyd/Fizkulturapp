export const getSportColor = (activityType: string) => {
  const type = activityType.toLowerCase();
  if (type.includes('футбол')) return 'bg-[#D71E1B] text-white';
  if (type.includes('баскетбол')) return 'bg-orange-500 text-white';
  if (type.includes('волейбол')) return 'bg-[#D71E1B] text-white';
  if (type.includes('бег') || type.includes('run')) return 'bg-[#FBD25A] text-black';
  if (type.includes('йога') || type.includes('yoga')) return 'bg-purple-400 text-white';
  if (type.includes('теннис')) return 'bg-[#FBD25A] text-black';
  if (type.includes('хокке')) return 'bg-[#D71E1B] text-white';
  return 'bg-[#D71E1B] text-white';
};

export const getSportBorder = (activityType: string) => {
  const type = activityType.toLowerCase();
  if (type.includes('футбол')) return 'border-l-[#D71E1B]';
  if (type.includes('баскетбол')) return 'border-l-orange-500';
  if (type.includes('волейбол')) return 'border-l-[#D71E1B]';
  if (type.includes('бег') || type.includes('run')) return 'border-l-[#FBD25A]';
  if (type.includes('йога') || type.includes('yoga')) return 'border-l-purple-400';
  if (type.includes('теннис')) return 'border-l-[#FBD25A]';
  if (type.includes('хокке')) return 'border-l-[#D71E1B]';
  return 'border-l-[#D71E1B]';
};

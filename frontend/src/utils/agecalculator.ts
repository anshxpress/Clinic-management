//age - Calculator
export const calculateAge = (dob: string | Date): number => {
  if (!dob) return 0;

  const birthDate = new Date(dob);
  const today = new Date();

  if (isNaN(birthDate.getTime())) return 0;

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  // Allow only 1–2 digit age
  if (age < 0) return 0;
  if (age > 99) return 99;

  return age;
};

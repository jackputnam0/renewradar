export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

export const logistic = (x: number): number => 1 / (1 + Math.exp(-x));

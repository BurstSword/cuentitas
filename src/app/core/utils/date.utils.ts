export const toMonthKey = (date: string): string => date.slice(0, 7);
export const todayIso = (): string => new Date().toISOString().slice(0, 10);

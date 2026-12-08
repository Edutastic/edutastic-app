export const NUMBER_TRAIN_CARS = 6;
export const NUMBER_TRAIN_WEB_GAME = "/games/number-train/index.html";

const PROGRESS_KEY = "edutastic:number-train:cars:";

export function readNumberTrainProgress(profileId: string): number | null {
  try {
    const value = Number(localStorage.getItem(PROGRESS_KEY + (profileId || "guest")));
    return isNumberTrainProgress(value) ? value : 0;
  } catch {
    return null;
  }
}

export function isNumberTrainProgress(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= NUMBER_TRAIN_CARS;
}

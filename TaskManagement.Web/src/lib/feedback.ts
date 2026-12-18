import { toast } from "sonner";
import { getErrorMessage } from "./api";

export function toastError(error: unknown) {
  toast.error(getErrorMessage(error));
}

export function toastSuccess(message: string, description?: string) {
  toast.success(message, description ? { description } : undefined);
}

export async function runAction(action: () => Promise<unknown>, success: string) {
  try {
    await action();
    toastSuccess(success);
    return true;
  } catch (error) {
    toastError(error);
    return false;
  }
}

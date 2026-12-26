export const SNACKBAR_EVENT = "authflow:snackbar";

export function showSnackbar(message: string) {
  window.dispatchEvent(new CustomEvent(SNACKBAR_EVENT, { detail: message }));
}

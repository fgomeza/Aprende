// Asks UpdateRoot to check for a new build now, as it does when the app comes back to the
// foreground. It still reloads only on the home screen.
export const UPDATE_CHECK_EVENT = 'aprende:update-check';

export function requestUpdateCheck() {
  window.dispatchEvent(new Event(UPDATE_CHECK_EVENT));
}

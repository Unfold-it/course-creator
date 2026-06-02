// Tags applied to every goal this app creates, so a future "My Courses" view
// can filter UnfoldIt goals down to ones created here.
export const APP_NAME = "course-creator";
export const APP_TAG = `app=${APP_NAME}`;

export function buildMetadata(source: "generate" | "template", extra?: Record<string, string>): Record<string, string> {
  return { app: APP_NAME, source, ...extra };
}

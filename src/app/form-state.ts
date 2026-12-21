/** What a Server Action sends back when it did not succeed. Success redirects or refreshes. */
export type FormState = {
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** What the person typed, so a failed submit does not empty the form. */
  values?: Record<string, string>;
};

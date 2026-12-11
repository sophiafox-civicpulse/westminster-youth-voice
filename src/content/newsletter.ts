// "Get updates from Civic Pulse": the email sign-up at the foot of every page.
//
// Drafted wording for Sophia to approve (docs/HANDOVER.md → Still
// outstanding). Promise only what the project does: there is no schedule,
// and nothing is emailed automatically. Sophia writes and sends each update
// in Resend → Broadcasts, which carries the unsubscribe link.

export const newsletter = {
  label: "Get updates from Civic Pulse",
  lead: "Occasional emails with project news, including when ward-level findings are published.",
  fields: {
    email: "Email address",
    adult: "I'm 18 or over",
  },
  /** Followed by a link to the engagement platform (/get-involved). */
  audience:
    "This list is for adults and organisations. If you're 16–18, the best way to get involved is through our",
  audienceLink: "engagement platform",
  submit: "Sign up",
  submitting: "Signing up…",
  /** Followed by a link to the privacy page. */
  note: "We'll use your address only for these updates, and you can unsubscribe at any time. Read more on our",
  noteLink: "privacy page",
  successHeading: "You're on the list",
  /** {email} is replaced with the address the person entered; the contact email follows. */
  success: "We'll send updates to {email}. To unsubscribe, use the link in any of them or email",
  errorHeading: "You're not signed up yet",
  errors: {
    invalid: "Please check the fields marked below.",
    tooFast: "That was quicker than we expected. Please wait a few seconds and try again.",
    rateLimited: "We've had a lot of sign-ups in the last hour. Please try again later.",
    general: "Something went wrong on our side.",
    emailFallback: "You can also ask to be added by emailing",
  },
  retry: "Try again",
};

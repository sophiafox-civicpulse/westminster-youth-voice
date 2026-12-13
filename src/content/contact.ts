// Contact (/contact).

export const contact = {
  title: "Contact",
  email: {
    label: "Email",
  },
  whoFor: {
    label: "Who should get in touch",
    groups: ["Councillors", "Council officers", "Schools", "Youth organisations", "Press"],
  },
  form: {
    label: "Contact form",
    /** Shown until the real contact form is connected. */
    comingSoon: "Our contact form is opening soon — email us in the meantime.",
    audienceLead:
      "This form is for organisations and adults. If you're 16–18 and want to take part, use our",
    audienceLink: "engagement platform",
    fields: {
      name: "Name",
      organisation: "Organisation",
      role: "Role",
      email: "Email address",
      senderType: "I'm getting in touch as",
      senderTypePrompt: "Choose one",
      message: "Message",
      messageHint: "Between 20 and 2,000 characters.",
      optional: "optional",
    },
    submit: "Send message",
    submitting: "Sending…",
    /** {email} is replaced with the address the person entered. */
    success: "Thanks — we'll reply to {email} within a few working days.",
    successHeading: "Message sent",
    errorHeading: "Your message wasn't sent",
    errors: {
      invalid: "Please check the fields marked below.",
      tooFast: "That was quicker than we expected. Please wait a few seconds and send it again.",
      rateLimited:
        "We've received several messages from you in the last hour. Please try again later.",
      general: "Something went wrong on our side.",
      emailFallback: "You can also email us directly at",
    },
  },
};

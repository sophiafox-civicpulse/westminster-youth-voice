// Privacy (/privacy). Short, plain English, and it must describe what the site
// actually does, not what we intend it to do.

export type PrivacySection = { heading: string; paragraphs: string[] };

export const privacy = {
  title: "Privacy",
  lastUpdatedLabel: "Last updated",
  sections: {
    survey: {
      heading: "Survey responses",
      paragraphs: [
        "This website does not collect survey responses. The survey is hosted on a separate form platform, under that platform's own privacy terms.",
      ],
    },
    contactForm: {
      heading: "The contact form",
      paragraphs: [
        "The contact form is not open yet. When it opens, this section will explain what it collects, why, where it is stored, who can read it and how long it is kept.",
      ],
    },
    cookies: {
      heading: "Cookies and analytics",
      paragraphs: [
        "This website does not set cookies of its own and does not use analytics or advertising trackers.",
      ],
    },
    providers: {
      heading: "Who provides the website",
      paragraphs: [
        "The website is built and hosted with Lovable (lovable.dev). Like any web host, it processes technical information such as your IP address and the pages you request in order to deliver the site.",
        "Fonts are loaded from Google Fonts. When a page loads, your browser requests the font files from Google's servers, which receive your IP address.",
      ],
    },
    contact: {
      heading: "Questions",
      paragraphs: ["If you have a question about your data, email"],
    },
  } satisfies Record<string, PrivacySection>,
};

// Privacy (/privacy). Short, plain English, and it must describe what the site
// actually does, not what we intend it to do.

import { site } from "@/data/site";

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
        "The contact form is for adults and organisations. It collects your name, your email address, the type of organisation you're getting in touch from, your message and, if you choose to give them, your organisation and role.",
        "We use these details only to read and reply to your message.",
        "Messages are stored in the project's database on Lovable Cloud, which is built on Supabase. They are not visible on the website. They can be read through a passkey-protected admin page used by the project lead, and by anyone with access to the project's Lovable account.",
        `Each message is also emailed to the project inbox (${site.contactEmail}) through Resend (resend.com), an email delivery service, which handles your details only to deliver that email.`,
        "Messages are deleted from the database automatically 12 months after they are sent.",
        "To help block spam, the server briefly keeps a scrambled (hashed) form of your IP address to limit how many messages can be sent in an hour. It is deleted within two days and is not linked to your message.",
        `To ask for your message to be deleted sooner, email ${site.contactEmail}.`,
      ],
    },
    emailUpdates: {
      heading: "Email updates",
      paragraphs: [
        "The \"Get updates from Civic Pulse\" sign-up at the foot of every page is for adults and organisations. It collects only your email address, and asks you to confirm that you're 18 or over. If you're under 18, please don't sign up: the best way to get involved is through our engagement platform.",
        "We use your address only to send occasional updates about the project. Signing up is separate from the survey and is not linked to any survey answers.",
        "Addresses are stored in the project's database on Lovable Cloud, which is built on Supabase. They are not visible on the website. They can be read through the passkey-protected admin page used by the project lead, and by anyone with access to the project's Lovable account.",
        "Your address is also added to the project's mailing list on Resend (resend.com), which sends the updates. Each update goes to you alone, so subscribers can't see each other's addresses, and includes an unsubscribe link.",
        `We keep your address until you unsubscribe. Use the link in any update, or email ${site.contactEmail}. If you use the link, Resend stops the updates straight away and keeps a record that you unsubscribed, so you aren't emailed again. Your address is deleted from our database when we next open the list.`,
        "As with the contact form, the server briefly keeps a scrambled (hashed) form of your IP address to limit how many sign-ups can come from one connection in an hour. It is deleted within two days and is not linked to your address.",
      ],
    },
    cookies: {
      heading: "Cookies and analytics",
      paragraphs: [
        "This website's own code sets no cookies and uses no advertising trackers. Lovable, which hosts the site, adds its own visit statistics, and Cloudflare, which delivers it, adds a bot check.",
        "Lovable's analytics script (/~flock.js) records which pages are viewed, the site you came from and your browser type, using a session-id cookie that expires after 30 minutes. A second Lovable script (/__l5e/events.js) reports how quickly pages load, any errors, and moves between pages. Lovable also sets a __dpl cookie for one day so you keep seeing the same version of the site. These statistics appear as totals, such as visitors per page and country, in the project's Lovable account.",
        "Cloudflare may set a short-lived __cf_bm cookie to tell people from bots.",
        "Your browser's session storage is used to remember your scroll position as you move between pages. It stays on your device, is not sent to us, and is cleared when you close the tab.",
      ],
    },
    providers: {
      heading: "Who provides the website",
      paragraphs: [
        "The website is built and hosted with Lovable (lovable.dev). Like any web host, it processes technical information such as your IP address and the pages you request in order to deliver the site.",
        "Emails from the contact form and the email updates are sent through Resend (resend.com), which receives the details needed to deliver them, as described above.",
        "Fonts are loaded from Google Fonts. When a page loads, your browser requests the font files from Google's servers, which receive your IP address.",
        "When partner organisations are listed, their logos are loaded from the project's file storage on Lovable Cloud (built on Supabase), which also receives your IP address when your browser fetches them.",
      ],
    },
    contact: {
      heading: "Questions",
      paragraphs: ["If you have a question about your data, email"],
    },
  } satisfies Record<string, PrivacySection>,
};

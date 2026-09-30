import { contact } from "@/content/contact";
import { ComingSoon } from "./ComingSoon";

/** Replaced by the real contact form in the functionality pass. */
export function ContactFormSlot() {
  return <ComingSoon>{contact.form.comingSoon}</ComingSoon>;
}

import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/info-page";
import { contactEmail, contactPhoneDisplay, contactWhatsApp } from "@/lib/contact";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});

function ContactPage() {
  return (
    <InfoPage title="Contact">
      <p>Une question sur ringSud, votre compte ou un message ? Écrivez-nous.</p>
      <p>
        E-mail :{" "}
        <a className="text-accent underline" href={`mailto:${contactEmail}`}>
          {contactEmail}
        </a>
      </p>
      <p>
        WhatsApp :{" "}
        <a className="text-accent underline" href={contactWhatsApp} target="_blank" rel="noreferrer">
          {contactPhoneDisplay}
        </a>
      </p>
    </InfoPage>
  );
}

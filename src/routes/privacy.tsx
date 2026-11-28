import { createFileRoute, Link } from "@tanstack/react-router";
import { InfoPage } from "@/components/info-page";
import { contactEmail } from "@/lib/contact";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <InfoPage title="Politique d'utilisation">
      <p>Cette page décrit les données que ringSud utilise pour faire fonctionner le service.</p>
      <p>
        Compte : adresse e-mail, nom affiché et identifiant, gérés par Firebase Authentication. Messages : le texte, l'auteur et la date, stockés dans Cloud Firestore.
      </p>
      <p>
        Ces données servent uniquement à afficher le fil, votre profil et à sécuriser l'accès à votre compte. Elles ne sont pas vendues.
      </p>
      <p>
        La lecture du fil est publique. Ne publiez pas d'information que vous souhaitez garder privée.
      </p>
      <p>
        Vous pouvez supprimer vos messages depuis votre compte. Pour supprimer le compte ou poser une question sur vos données, écrivez à{" "}
        <a className="text-accent underline" href={`mailto:${contactEmail}`}>
          {contactEmail}
        </a>{" "}
        ou passez par la page{" "}
        <Link to="/contact" className="text-accent underline">
          Contact
        </Link>
        .
      </p>
    </InfoPage>
  );
}

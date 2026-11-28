import { createFileRoute, Link } from "@tanstack/react-router";
import { InfoPage } from "@/components/info-page";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
});

function TermsPage() {
  return (
    <InfoPage title="Conditions d'utilisation">
      <p>En créant un compte ou en publiant sur ringSud, vous acceptez ces conditions.</p>
      <p>
        ringSud est réservé au texte. Chaque message est limité à 400 caractères. Vous êtes responsable de ce que vous publiez.
      </p>
      <p>
        Il est interdit de publier du contenu illégal, haineux, menaçant, ou qui porte atteinte à la vie privée d'autrui. Nous pouvons retirer un message ou fermer un compte qui ne respecte pas ces règles.
      </p>
      <p>
        Vous gardez vos textes. Vous nous autorisez à les afficher sur ringSud tant qu'ils restent publiés. Vous pouvez les supprimer depuis votre compte.
      </p>
      <p>
        Le service est fourni tel quel, sans garantie de disponibilité permanente. Ces conditions peuvent être mises à jour ; la date de la page fait foi lors de votre prochaine visite.
      </p>
      <p>
        Pour toute question :{" "}
        <Link to="/contact" className="text-accent underline">
          Contact
        </Link>
        .
      </p>
    </InfoPage>
  );
}

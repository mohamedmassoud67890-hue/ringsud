import { createFileRoute, Link } from "@tanstack/react-router";
import { InfoPage } from "@/components/info-page";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});

function AboutPage() {
  return (
    <InfoPage title="À propos">
      <p>
        ringSud est un réseau social en texte seulement. Vous publiez une pensée, et le monde la lit. Pas de photos, pas de vidéos : juste des mots.
      </p>
      <p>
        La lecture est ouverte à tous. Un compte sert à publier, à garder vos messages et à les supprimer.
      </p>
      <p>
        Le service est édité par Mohamed Massoud. Pour une question, écrivez-nous depuis la page{" "}
        <Link to="/contact" className="text-accent underline">
          Contact
        </Link>
        .
      </p>
    </InfoPage>
  );
}

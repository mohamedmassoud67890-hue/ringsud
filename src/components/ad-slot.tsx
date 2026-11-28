import type { SidebarAd } from "@/lib/ads";

export function AdSlot({ ads }: { ads: SidebarAd[] }) {
  if (ads.length === 0) return null;

  return (
    <div className="rounded-xl border border-line bg-surface/60 p-4">
      <p className="mb-3 text-xs font-bold uppercase tracking-wide text-muted">Publicité</p>
      <div className="flex flex-col gap-3">
        {ads.map((ad) => (
          <a
            key={ad.id}
            href={ad.href}
            className="block rounded-lg border border-line bg-surface px-3 py-3 text-sm"
          >
            <span className="text-xs text-muted">{ad.sponsor}</span>
            <span className="mt-1 block font-bold text-ink">{ad.title}</span>
            <span className="mt-1 block text-muted">{ad.text}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

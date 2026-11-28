import { MediaThumb } from "@/components/ships/media-thumb"
import { loadOreGuide } from "@/lib/ships/ore-guide"
import { oreArt } from "@/lib/ships/local-media"
import { kindLabel } from "@/lib/ships/ores"

export async function OreGuide({
  method,
  title,
}: {
  method: "ship" | "roc"
  title: string
}) {
  const guide = await loadOreGuide(method)
  return (
    <section className="ship-section">
      <h2>{title}</h2>
      <p className="muted">
        {guide.source === "STARVEIN"
          ? `Locations from STARVEIN${guide.patch ? `, patch ${guide.patch}` : ""}. Cached for 12 hours. Rock type is the label STARVEIN gives that deposit.`
          : guide.source === "UEX"
            ? "STARVEIN did not return places, so these bodies come from UEX. Rock type is not in that feed."
            : guide.note}
      </p>
      {guide.note && guide.source !== "unavailable" ? <p className="muted">{guide.note}</p> : null}
      {guide.ores.map((ore) => (
        <div key={ore.code}>
          <h3>
            <MediaThumb src={oreArt(ore.name)} alt={`${ore.name} ore`} kind="rock" />
            {ore.name}
          </h3>
          <ul className="spec-list">
            {ore.places.map((place) => (
              <li key={`${place.system}-${place.body}`}>
                <span>{place.system}</span>
                <strong>
                  {place.body} · {kindLabel(place.kind)}
                </strong>
                <em>{place.rocks.length ? place.rocks.join(", ") : "Rock type not listed"}</em>
              </li>
            ))}
          </ul>
          {ore.morePlaces > 0 ? (
            <p className="muted">
              {ore.morePlaces} more {ore.morePlaces === 1 ? "body" : "bodies"} in the cached catalog.
            </p>
          ) : null}
        </div>
      ))}
    </section>
  )
}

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
    <section className="ship-section ore-guide">
      <h2>{title}</h2>
      <p className="caption">
        {guide.source === "STARVEIN"
          ? `STARVEIN${guide.patch ? ` · ${guide.patch}` : ""}. Cached 12 hours.`
          : guide.source === "UEX"
            ? "UEX bodies. STARVEIN returned no places. Rock type is not in this feed."
            : guide.note}
        {guide.note && guide.source !== "unavailable" ? ` ${guide.note}` : ""}
      </p>
      {guide.ores.map((ore, index) => {
        const shown = ore.places.length
        const total = shown + ore.morePlaces
        return (
          <details key={ore.code} className="ore-block" open={index < 2}>
            <summary>
              <MediaThumb src={oreArt(ore.name)} alt="" kind="rock" />
              <span className="ore-name">{ore.name}</span>
              <span className="ore-count">
                {total} {total === 1 ? "place" : "places"}
              </span>
            </summary>
            <ul className="ore-grid">
              {ore.places.map((place) => (
                <li key={`${place.system}-${place.body}`}>
                  <span className="ore-system">{place.system}</span>
                  <span className="ore-body">
                    {place.body}
                    <span className="ore-kind"> {kindLabel(place.kind)}</span>
                  </span>
                  <span className="ore-rock">{place.rocks.length ? place.rocks.join(", ") : "Rock type not listed"}</span>
                </li>
              ))}
            </ul>
            {ore.morePlaces > 0 ? (
              <p className="caption">
                {ore.morePlaces} more {ore.morePlaces === 1 ? "body" : "bodies"} in the cached catalog.
              </p>
            ) : null}
          </details>
        )
      })}
    </section>
  )
}

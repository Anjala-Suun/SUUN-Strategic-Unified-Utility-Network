"use client"

import { useMemo, useState } from "react"
import { evaluateBreak, type EquippedModule } from "@/lib/ships/break"
import { MediaThumb } from "@/components/ships/media-thumb"
import type { CatalogItem, RockPreset } from "@/lib/ships/types"

function chips(item: CatalogItem) {
  const rows = [
    item.passive ? "Passive" : "Active",
    item.resistance ? `Resistance ${item.resistance}%` : null,
    item.powerModifier ? `Power ${item.powerModifier > 0 ? "+" : ""}${Math.round(item.powerModifier * 100)}%` : null,
    item.instability ? `Instability ${item.instability}%` : null,
  ].filter((chip): chip is string => Boolean(chip))
  return rows
}

export function RockCalculator({
  heads,
  modules,
  gadgets,
  presets,
  presetNote,
}: {
  heads: CatalogItem[]
  modules: CatalogItem[]
  gadgets: CatalogItem[]
  presets: RockPreset[]
  presetNote: string | null
}) {
  const defaultHead = heads.find((head) => head.name.startsWith("Helix I"))?.id ?? heads[0]?.id ?? ""
  const [mass, setMass] = useState("8500")
  const [resistance, setResistance] = useState("40")
  const [instability, setInstability] = useState("")
  const [headId, setHeadId] = useState(defaultHead)
  const [moduleIds, setModuleIds] = useState<string[]>([])
  const [enabled, setEnabled] = useState<Record<string, boolean>>({})
  const [gadgetId, setGadgetId] = useState("")

  const head = heads.find((item) => item.id === headId) ?? null
  const slots = head?.slots ?? 0

  function toggleModule(id: string) {
    setModuleIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id)
      if (current.length >= slots) return current
      return [...current, id]
    })
  }

  const result = useMemo(() => {
    if (!head) return null
    const massKg = Number(mass)
    const resistancePercent = Number(resistance)
    if (!Number.isFinite(massKg) || massKg <= 0 || !Number.isFinite(resistancePercent)) return null
    const equipped: EquippedModule[] = moduleIds
      .map((id) => modules.find((item) => item.id === id))
      .filter((item): item is CatalogItem => Boolean(item))
      .map((item) => ({
        name: item.name,
        passive: item.passive,
        enabled: item.passive || enabled[item.id] !== false,
        powerModifier: item.powerModifier,
        resistance: item.resistance,
        instability: item.instability,
        window: item.window,
      }))
    const gadget = gadgets.find((item) => item.id === gadgetId) ?? null
    return evaluateBreak({
      massKg,
      resistancePercent,
      instabilityPercent: instability.trim() === "" ? null : Number(instability),
      laserMaxPower: head.maxPower,
      laserResistance: head.resistance,
      laserInstability: head.instability,
      laserWindow: head.window,
      modules: equipped,
      gadget: gadget
        ? {
            name: gadget.name,
            resistance: gadget.resistance,
            instability: gadget.instability,
            window: gadget.window,
          }
        : null,
    })
  }, [enabled, gadgetId, gadgets, head, instability, mass, moduleIds, modules, resistance])

  if (heads.length === 0) {
    return <p className="panel">The mining-head catalog did not load, so the calculator has nothing to score.</p>
  }

  return (
    <form className="calc" onSubmit={(event) => event.preventDefault()}>
      <div className="calc-layout">
        <section className="calc-col">
          <h2 className="section-rule">Scanner</h2>
          <div className="calc-grid">
            <label className="ship-field">
              Mass (kg)
              <input inputMode="decimal" value={mass} onChange={(event) => setMass(event.target.value)} />
            </label>
            <label className="ship-field">
              Resistance (%)
              <input inputMode="decimal" value={resistance} onChange={(event) => setResistance(event.target.value)} />
            </label>
            <label className="ship-field ship-field-wide">
              Instability (optional, %)
              <input inputMode="decimal" value={instability} onChange={(event) => setInstability(event.target.value)} />
            </label>
            <label className="ship-field ship-field-wide">
              Laser head
              <select
                value={headId}
                onChange={(event) => {
                  setHeadId(event.target.value)
                  setModuleIds([])
                }}
              >
                {heads.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.maxPower.toLocaleString("en-US")} power · {item.slots} slots
                  </option>
                ))}
              </select>
            </label>
            {presets.length ? (
              <label className="ship-field ship-field-wide">
                Rock preset
                <select
                  defaultValue=""
                  onChange={(event) => {
                    const preset = presets.find((item) => item.name === event.target.value)
                    if (!preset) return
                    setResistance(String(Math.round(preset.resistance * 10) / 10))
                    setInstability(preset.instability === null ? "" : String(Math.round(preset.instability * 10) / 10))
                  }}
                >
                  <option value="">Type the scanner numbers, or pick a preset</option>
                  {presets.map((preset) => (
                    <option key={preset.name} value={preset.name}>
                      {preset.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
          {presetNote ? <p className="muted">{presetNote}</p> : null}
          {head ? (
            <figure className="gear-preview">
              <MediaThumb src={head.image} alt={head.name} kind="laser" />
              <figcaption>
                {head.name}
                <span className="chip">{head.maxPower.toLocaleString("en-US")} power</span>
                <span className="chip">{head.slots} slots</span>
              </figcaption>
            </figure>
          ) : null}
        </section>

        <section className="calc-col">
          <h2 className="section-rule">Modules ({moduleIds.length}/{slots})</h2>
          {slots === 0 ? <p className="muted">This head has no module slots.</p> : null}
          <ul className="module-grid">
            {modules.map((item) => {
              const checked = moduleIds.includes(item.id)
              return (
                <li key={item.id}>
                  <label className={checked ? "module-card is-on" : "module-card"}>
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!checked && moduleIds.length >= slots}
                      onChange={() => toggleModule(item.id)}
                    />
                    <MediaThumb src={item.image} alt={item.name} kind="module" />
                    <span className="module-copy">
                      <strong>{item.name}</strong>
                      <span className="chips">
                        {chips(item).map((chip) => (
                          <span key={chip} className={chip.startsWith("Power") ? "chip chip-hot" : "chip"}>
                            {chip}
                          </span>
                        ))}
                      </span>
                    </span>
                  </label>
                  {checked && !item.passive ? (
                    <label className="firing-toggle">
                      <input
                        type="checkbox"
                        checked={enabled[item.id] !== false}
                        onChange={(event) => setEnabled((current) => ({ ...current, [item.id]: event.target.checked }))}
                      />
                      Count it as firing
                    </label>
                  ) : null}
                </li>
              )
            })}
          </ul>
          <h2 className="section-rule">One gadget</h2>
          <ul className="module-grid">
            <li>
              <label className={gadgetId === "" ? "module-card is-on" : "module-card"}>
                <input type="radio" name="gadget" checked={gadgetId === ""} onChange={() => setGadgetId("")} />
                <span className="module-copy">
                  <strong>None</strong>
                </span>
              </label>
            </li>
            {gadgets.map((item) => (
              <li key={item.id}>
                <label className={gadgetId === item.id ? "module-card is-on" : "module-card"}>
                  <input type="radio" name="gadget" checked={gadgetId === item.id} onChange={() => setGadgetId(item.id)} />
                  <MediaThumb src={item.image} alt={item.name} kind="gadget" />
                  <span className="module-copy">
                    <strong>{item.name}</strong>
                    <span className="chips">
                      {item.resistance ? <span className="chip">Resistance {item.resistance}%</span> : null}
                      {item.instability ? <span className="chip">Instability {item.instability}%</span> : null}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        <aside className={result && !result.canBreak ? "calc-results panel is-warn" : "calc-results panel"} aria-live="polite">
          <h2 className="section-rule">Verdict</h2>
          {result ? (
            <>
              <p className="verdict">{result.canBreak ? "It can break" : "It cannot break"}</p>
              <p>
                Active power {Math.round(result.activePower).toLocaleString("en-US")} versus required{" "}
                {Number.isFinite(result.requiredPower) ? Math.round(result.requiredPower).toLocaleString("en-US") : "beyond the cap"}.
              </p>
              <p>
                Effective resistance {Math.round(result.effectiveResistance * 1000) / 10}%. Largest mass at this resistance{" "}
                {Math.round(result.maxMass).toLocaleString("en-US")} kg.
              </p>
              {result.caution ? <p className="chip chip-hot">Surplus under 10%. Treat this rock as close.</p> : null}
              <p>{result.windowNote}</p>
              {result.adjustedInstability !== null ? (
                <p className="muted">Adjusted instability {Math.round(result.adjustedInstability * 10) / 10}%.</p>
              ) : null}
              {result.canBreak ? null : (
                <p>
                  Try Helix I with Surge and Sabir, or a lighter mass. Klein-S1 is the no-slot alternative. A 4.10.3 starting
                  point, not a guarantee.
                </p>
              )}
            </>
          ) : (
            <p className="muted">Enter a mass above zero and a resistance to score the rock.</p>
          )}
        </aside>
      </div>
    </form>
  )
}

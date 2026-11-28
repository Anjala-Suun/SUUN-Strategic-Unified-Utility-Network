"use client"

import { useMemo, useState } from "react"
import { evaluateBreak, type EquippedModule } from "@/lib/ships/break"
import type { CatalogItem, RockPreset } from "@/lib/ships/types"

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
      <div className="calc-grid">
        <label className="ship-field">
          Mass (kg)
          <input inputMode="decimal" value={mass} onChange={(event) => setMass(event.target.value)} />
        </label>
        <label className="ship-field">
          Resistance (%)
          <input inputMode="decimal" value={resistance} onChange={(event) => setResistance(event.target.value)} />
        </label>
        <label className="ship-field">
          Instability (optional, %)
          <input inputMode="decimal" value={instability} onChange={(event) => setInstability(event.target.value)} />
        </label>
        <label className="ship-field">
          Laser head
          <select value={headId} onChange={(event) => { setHeadId(event.target.value); setModuleIds([]) }}>
            {heads.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.maxPower.toLocaleString("en-US")} power · {item.slots} slots
              </option>
            ))}
          </select>
        </label>
        {presets.length ? (
          <label className="ship-field">
            Rock preset
            <select
              value=""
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
      <fieldset className="calc-set">
        <legend>Modules ({moduleIds.length}/{slots})</legend>
        {slots === 0 ? <p className="muted">This head has no module slots.</p> : null}
        <ul className="choice-list">
          {modules.map((item) => {
            const checked = moduleIds.includes(item.id)
            return (
              <li key={item.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!checked && moduleIds.length >= slots}
                    onChange={() => toggleModule(item.id)}
                  />
                  <span>
                    {item.name}
                    {item.passive ? " · passive" : " · active"}
                    {item.resistance ? ` · resistance ${item.resistance}%` : ""}
                    {item.powerModifier ? ` · power ${Math.round(item.powerModifier * 100)}%` : ""}
                  </span>
                </label>
                {checked && !item.passive ? (
                  <label className="muted">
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
      </fieldset>
      <fieldset className="calc-set">
        <legend>One gadget</legend>
        <label className="ship-field">
          Gadget
          <select value={gadgetId} onChange={(event) => setGadgetId(event.target.value)}>
            <option value="">None</option>
            {gadgets.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.resistance ? ` · resistance ${item.resistance}%` : ""}
              </option>
            ))}
          </select>
        </label>
      </fieldset>
      {result ? (
        <div className="panel" aria-live="polite">
          <p className="eyebrow">{result.canBreak ? "It can break" : "It cannot break"}</p>
          <p className="lede">
            Active power {Math.round(result.activePower).toLocaleString("en-US")} versus required{" "}
            {Number.isFinite(result.requiredPower) ? Math.round(result.requiredPower).toLocaleString("en-US") : "beyond the cap"}.
            Effective resistance {Math.round(result.effectiveResistance * 1000) / 10}%. Largest mass at this resistance{" "}
            {Math.round(result.maxMass).toLocaleString("en-US")} kg.
          </p>
          {result.caution ? (
            <p>The surplus is under 10%. Rocks vary in the charge minigame, so treat this as close.</p>
          ) : null}
          <p>{result.windowNote}</p>
          {result.adjustedInstability !== null ? (
            <p className="muted">Adjusted instability {Math.round(result.adjustedInstability * 10) / 10}%.</p>
          ) : null}
          {result.canBreak ? null : (
            <p>
              Try Helix I with Surge and Sabir on a resistant rock, or a lighter mass. Klein-S1 is the no-slot alternative.
              That is a 4.10.3 starting point, not a guarantee.
            </p>
          )}
        </div>
      ) : (
        <p className="muted">Enter a mass above zero and a resistance to score the rock.</p>
      )}
    </form>
  )
}

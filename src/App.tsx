import { useEffect, useMemo, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import type { Map as MapLibreMap } from 'maplibre-gl'
import mapLibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import buffer from '@turf/buffer'
import { Building2, ChevronDown, CircleHelp, Compass, Expand, Layers3, MapPin, MousePointer2, RotateCcw, Ruler, SlidersHorizontal, Sparkles } from 'lucide-react'
import './App.css'

type Point = [number, number]
type Shape = 'courtyard' | 'slim' | 'tower'
type SavedStudy = { plot: Point[]; road: number; roadEdge: number; type: string; active: Shape }

const initialPlot: Point[] = [
  [100.56572, 13.73655], [100.56612, 13.73648], [100.56618, 13.73691],
  [100.56579, 13.73700],
]

const rules = { far: 8, osr: 4, front: 6, side: 3, height: 23 }
const zoneInfo = 'B.E. 2556 (2013) · Zone ย.10'
const mr55Clearance = (height: number) => Math.min(6, Math.max(3, height / 8))

function areaOf(points: Point[]) {
  if (points.length < 3) return 0
  const lat = points.reduce((sum, p) => sum + p[1], 0) / points.length
  const kx = 111320 * Math.cos(lat * Math.PI / 180)
  const ky = 110540
  const xy = points.map(([lng, y]) => [lng * kx, y * ky])
  return Math.abs(xy.reduce((sum, p, i) => {
    const n = xy[(i + 1) % xy.length]
    return sum + p[0] * n[1] - n[0] * p[1]
  }, 0) / 2)
}

function distanceMeters(a: Point, b: Point) {
  const lat = (a[1] + b[1]) / 2 * Math.PI / 180
  return Math.hypot((b[0] - a[0]) * 111320 * Math.cos(lat), (b[1] - a[1]) * 110540)
}

function loadStudy(): SavedStudy | null {
  try {
    const saved = localStorage.getItem('fieldnote-study')
    if (!saved) return null
    const value = JSON.parse(saved) as Partial<SavedStudy>
    const validPlot = Array.isArray(value.plot) && value.plot.length >= 3 && value.plot.every((point) =>
      Array.isArray(point) && point.length === 2 && point.every(Number.isFinite))
    if (!validPlot || typeof value.road !== 'number' || !['courtyard', 'slim', 'tower'].includes(value.active || '')) return null
    return {
      plot: value.plot as Point[],
      road: Math.min(30, Math.max(4, value.road)),
      roadEdge: Math.max(0, Math.min(value.plot!.length - 1, Number(value.roadEdge) || 0)),
      type: ['Condominium', 'Office', 'Hotel'].includes(value.type || '') ? value.type! : 'Condominium',
      active: value.active as Shape,
    }
  } catch {
    return null
  }
}

function App() {
  const mapEl = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const [savedStudy] = useState(loadStudy)
  const [plot, setPlot] = useState<Point[]>(savedStudy?.plot || initialPlot)
  const [road, setRoad] = useState(savedStudy?.road || 12)
  const [roadEdge, setRoadEdge] = useState(savedStudy?.roadEdge || 0)
  const [type, setType] = useState(savedStudy?.type || 'Condominium')
  const [active, setActive] = useState<Shape>(savedStudy?.active || 'courtyard')
  const [drawing, setDrawing] = useState(false)
  const [showRules, setShowRules] = useState(true)
  const [mapReady, setMapReady] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [showParcelTools, setShowParcelTools] = useState(true)
  const [showZoneNote, setShowZoneNote] = useState(false)
  const [is3d, setIs3d] = useState(true)
  const [measureMode, setMeasureMode] = useState(false)
  const [measurePts, setMeasurePts] = useState<Point[]>([])
  const plotArea = useMemo(() => areaOf(plot), [plot])
  const edgeLengths = useMemo(() => plot.map((point, index) => distanceMeters(point, plot[(index + 1) % plot.length])), [plot])
  const frontage = edgeLengths[roadEdge] || 0
  const maxGfa = plotArea * rules.far

  useEffect(() => {
    localStorage.setItem('fieldnote-study', JSON.stringify({ plot, road, roadEdge, type, active } satisfies SavedStudy))
  }, [plot, road, roadEdge, type, active])

  useEffect(() => {
    if (!mapEl.current || mapRef.current) return
    maplibregl.setWorkerUrl(mapLibreWorkerUrl)
    const map = new maplibregl.Map({
      container: mapEl.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [100.56595, 13.73672],
      zoom: 17.8,
      pitch: 54,
      bearing: -18,
      canvasContextAttributes: { antialias: true },
      maxPitch: 65,
    })
    mapRef.current = map
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right')
    map.on('load', () => {
      setMapReady(true)
      const style = map.getStyle()
      const sourceId = Object.keys(style.sources || {}).find((id) => id.includes('openmaptiles')) || 'openmaptiles'
      if (style.sources?.[sourceId]) {
        try {
          map.addLayer({
            id: 'context-buildings-3d',
            source: sourceId,
            'source-layer': 'building',
            type: 'fill-extrusion',
            minzoom: 14,
            paint: {
              'fill-extrusion-color': ['case', ['has', 'colour'], ['get', 'colour'], '#c7d2d8'],
              'fill-extrusion-height': ['coalesce', ['get', 'render_height'], ['get', 'height'], 8],
              'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], ['get', 'min_height'], 0],
              'fill-extrusion-opacity': 0.88,
            },
          })
        } catch { /* style may already include an equivalent building layer */ }
      }
      map.addSource('plot-source', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...initialPlot, initialPlot[0]]] } } })
      map.addLayer({ id: 'plot-fill', type: 'fill', source: 'plot-source', paint: { 'fill-color': '#cf5d3e', 'fill-opacity': 0.16 } })
      map.addLayer({ id: 'plot-line', type: 'line', source: 'plot-source', paint: { 'line-color': '#db6848', 'line-width': 3, 'line-dasharray': [2, 1] } })
      map.addSource('envelope-source', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
      map.addLayer({ id: 'envelope-fill', type: 'fill', source: 'envelope-source', paint: { 'fill-color': '#d5a44c', 'fill-opacity': 0.25 } })
      map.addLayer({ id: 'envelope-line', type: 'line', source: 'envelope-source', paint: { 'line-color': '#b87925', 'line-width': 2 } })
      map.addSource('concept-source', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
      map.addLayer({ id: 'concept-3d', type: 'fill-extrusion', source: 'concept-source', paint: {
        'fill-extrusion-color': ['get', 'color'],
        'fill-extrusion-height': ['get', 'height'],
        'fill-extrusion-base': 0,
        'fill-extrusion-opacity': 0.95,
      } })
    })
    return () => { map.remove(); mapRef.current = null }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapReady) return
    const plotSource = map.getSource('plot-source') as maplibregl.GeoJSONSource | undefined
    const envelopeSource = map.getSource('envelope-source') as maplibregl.GeoJSONSource | undefined
    const conceptSource = map.getSource('concept-source') as maplibregl.GeoJSONSource | undefined
    if (plotSource && plot.length >= 3) {
      plotSource.setData({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...plot, plot[0]]] } })
    const conceptHeight = active === 'tower' ? 57.6 : active === 'slim' ? 32 : 38.4
    const setback = Math.max(6, mr55Clearance(conceptHeight))
      const buffered = buffer({ type: 'Polygon', coordinates: [[...plot, plot[0]]] }, -setback, { units: 'meters' })
      const envelopeRings = buffered?.geometry.type === 'Polygon' ? buffered.geometry.coordinates : buffered?.geometry.type === 'MultiPolygon' ? buffered.geometry.coordinates[0] : []
      const inset = (envelopeRings[0] || plot).slice(0, -1) as Point[]
      const center = inset.reduce(([x, y], p) => [x + p[0] / inset.length, y + p[1] / inset.length], [0, 0] as Point)
      envelopeSource?.setData(buffered ? buffered as never : { type: 'FeatureCollection', features: [] })
      const dims = active === 'slim' ? [0.52, 0.9] : active === 'tower' ? [0.7, 0.7] : [0.8, 0.8]
      const ring = inset.map(([x, y]) => [center[0] + (x - center[0]) * dims[0], center[1] + (y - center[1]) * dims[1]] as Point)
      const hole = ring.map(([x, y]) => [center[0] + (x - center[0]) * 0.34, center[1] + (y - center[1]) * 0.34] as Point).reverse()
      const height = active === 'tower' ? 57.6 : active === 'slim' ? 32 : 38.4
      if (conceptSource) {
        const rings = [[...ring, ring[0]]]
        if (active === 'courtyard') rings.push([...hole, hole[0]])
        const feature = { type: 'Feature', properties: { height, color: active === 'tower' ? '#6f918b' : active === 'slim' ? '#ae8060' : '#c77954' }, geometry: { type: 'Polygon', coordinates: rings } }
        conceptSource.setData(feature as never)
      }
    } else if (plotSource) {
      plotSource.setData({ type: 'FeatureCollection', features: [] })
      envelopeSource?.setData({ type: 'FeatureCollection', features: [] })
      conceptSource?.setData({ type: 'FeatureCollection', features: [] })
    }
    if (drawing) map.getCanvas().style.cursor = 'crosshair'
    else map.getCanvas().style.cursor = ''
  }, [plot, active, drawing, mapReady, road])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const onClick = (e: maplibregl.MapMouseEvent) => {
      if (drawing) setPlot((p) => [...p, [e.lngLat.lng, e.lngLat.lat]])
      else if (measureMode) setMeasurePts((p) => (p.length >= 2 ? [[e.lngLat.lng, e.lngLat.lat]] : [...p, [e.lngLat.lng, e.lngLat.lat]]))
    }
    map.on('click', onClick)
    return () => { map.off('click', onClick) }
  }, [drawing, measureMode])

  const setPreset = (shape: Shape) => {
    setActive(shape)
  }
  const finishDrawing = () => {
    setDrawing(false)
    if (plot.length < 3) setPlot(initialPlot)
  }
  const toggleDrawing = () => {
    if (drawing) finishDrawing()
    else { setPlot([]); setRoadEdge(0); setDrawing(true) }
  }
  const reset = () => { setPlot(initialPlot); setRoadEdge(0); setDrawing(false); mapRef.current?.flyTo({ center: [100.56595, 13.73672], zoom: 17.8 }) }

  const designs = [
    { id: 'courtyard' as const, no: '01', name: 'Garden court', kind: 'MID-RISE · COURTYARD', floorCount: 12, floors: '12 floors', gfa: Math.round(maxGfa * 0.72), footprint: Math.round(maxGfa * 0.72 / 12), color: '#c77954', note: 'Open core · shaded edges' },
    { id: 'slim' as const, no: '02', name: 'Linear house', kind: 'SLIM PLATE · NORTH LIGHT', floorCount: 10, floors: '10 floors', gfa: Math.round(maxGfa * 0.58), footprint: Math.round(maxGfa * 0.58 / 10), color: '#ae8060', note: 'Narrow plate · long views' },
    { id: 'tower' as const, no: '03', name: 'Sky garden', kind: 'COMPACT · VERTICAL GREEN', floorCount: 18, floors: '18 floors', gfa: Math.round(maxGfa * 0.9), footprint: Math.round(maxGfa * 0.9 / 18), color: '#6f918b', note: 'Terraced greens · compact base' },
  ]
  const design = designs.find((d) => d.id === active) || designs[0]
  const designOpen = Math.max(0, plotArea - design.footprint)
  const requiredOpen = design.gfa * rules.osr / 100
  const height = design.floorCount * 3.2
  const requiredRoadWidth = design.gfa > 30000 ? 18 : 10
  const designChecks = [design.gfa <= maxGfa, designOpen >= requiredOpen, road >= requiredRoadWidth && frontage >= 12]
  const passed = designChecks.filter(Boolean).length
  const number = (n: number) => Math.round(n).toLocaleString('en-US')

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark"><span /></span><span>FIELDNOTE<span className="brand-sub"> / SILICON BRICKS</span></span></div>
        <div className="project-title"><span>FEASIBILITY STUDY</span><b>Site 031 · Sukhumvit 31</b></div>
        <div className="top-actions"><span className="live-dot" /> <span className="saved">Autosaved</span><button className="share" onClick={() => window.print()}>Export study <ChevronDown size={14} /></button><div className="avatar">SR</div></div>
      </header>
      <div className="workspace">
        <aside className="sidebar">
          <div className="side-head"><div><span className="eyebrow">SITE PARAMETERS</span><h1>Plot feasibility</h1></div><button className="icon-btn" aria-label="Help" aria-expanded={showHelp} onClick={() => setShowHelp(!showHelp)}><CircleHelp size={17} /></button></div>
          {showHelp && <div className="help-panel"><b>How to use</b><p>Draw the plot boundary on the map, set the public road width and the road-facing edge, then pick a concept. FAR, OSR and MR33 checks update live. Figures are early-stage screening estimates for the assumed ย.10 sample zone — not a permit or legal opinion.</p><button className="text-btn" onClick={() => setShowHelp(false)}>Close</button></div>}
          <div className="location-row"><MapPin size={16} /><div><b>Watthana, Bangkok</b><span>13.7367° N · 100.5660° E</span></div><button className="text-btn" onClick={() => mapRef.current?.flyTo({ center: [100.56595, 13.73672], zoom: 18.4 })}>Locate</button></div>
          <section className="section">
            <div className="section-title"><span>01</span><h2>Land parcel</h2><button className="icon-btn small" aria-label="Plot options" aria-expanded={showParcelTools} onClick={() => setShowParcelTools(!showParcelTools)}><SlidersHorizontal size={15} /></button></div>
            <div className="plot-metrics"><div><span>LAND AREA</span><b>{number(plotArea)} <small>m²</small></b></div><div><span>BOUNDARY</span><b>{plot.length} <small>points</small></b></div></div>
            {showParcelTools && <div className="draw-tools"><button className={`draw-btn ${drawing ? 'drawing' : ''}`} onClick={toggleDrawing}><MousePointer2 size={15} />{drawing ? 'Finish boundary' : 'Draw boundary'}<span className="key">D</span></button><button className="icon-btn" aria-label="Reset parcel" onClick={reset}><RotateCcw size={15} /></button></div>}
            {drawing && <div className="draw-hint">Click the map to place corners. Finish with <button onClick={finishDrawing}>Done drawing</button> · minimum 3 points.</div>}
          </section>
          <section className="section rules-section">
            <button className="section-title title-button" onClick={() => setShowRules(!showRules)}><span>02</span><h2>Planning controls</h2><span className="verified">● 2013 PLAN</span><ChevronDown className={showRules ? '' : 'closed'} size={15} /></button>
            {showRules && <><div className="zone-banner"><div className="zone-color" /><div><b>ย.10 <span>High-density residential</span></b><small>{zoneInfo}</small></div><button className="text-btn" aria-expanded={showZoneNote} onClick={() => setShowZoneNote(!showZoneNote)}>Change <ChevronDown size={12} /></button></div>
            {showZoneNote && <p className="zone-note">Sample zone is fixed to ย.10 for this study. Parcel-level zoning lookup is not included — see “What's still wrong” in the submission doc.</p>}
            <div className="rule-grid">
              <div className="rule-cell"><span>FLOOR AREA RATIO</span><b>8.0 <small>× land area</small></b><div className="bar"><i style={{ width: '83%' }} /></div></div>
              <div className="rule-cell"><span>OPEN SPACE RATIO</span><b>4% <small>of GFA</small></b><div className="bar open"><i style={{ width: '32%' }} /></div></div>
              <div className="rule-cell"><span>PUBLIC ROAD WIDTH</span><b>{road} <small>m · assumed</small></b><input aria-label="Public road width in metres" type="range" min="4" max="30" value={road} onChange={(e) => setRoad(+e.target.value)} /><small>Access screen · frontage also required</small></div>
              <div className="rule-cell"><span>HEIGHT CHECK</span><b>23 <small>m threshold*</small></b><div className="bar height"><i style={{ width: '45%' }} /></div></div>
            </div>
            {plot.length >= 3 && <label className="frontage-select"><span>ROAD-FACING EDGE · ASSUMED</span><select aria-label="Select plot edge facing the road" value={roadEdge} onChange={(e) => setRoadEdge(Number(e.target.value))}>{edgeLengths.map((length, index) => <option key={index} value={index}>Edge {index + 1} · {number(length)} m</option>)}</select><small>High-rise access also needs ≥12 m frontage.</small></label>}
            <div className="source-note"><span>i</span><p>Y.10 base FAR / OSR from the 2013 Bangkok plan. Building-control setbacks are preliminary; frontage and local overlays need confirmation.</p></div></>}
          </section>
          <section className="section program-section"><div className="section-title"><span>03</span><h2>Building program</h2></div><label className="select-wrap"><Building2 size={15} /><select value={type} onChange={(e) => setType(e.target.value)}><option>Condominium</option><option>Office</option><option>Hotel</option></select><ChevronDown size={14} /></label><div className="program-summary"><span>PLANNING USE</span><b>{type === 'Condominium' ? 'Permitted · ย.10' : 'Preliminary · review use table'}</b></div></section>
          <div className="sidebar-foot"><span className="foot-mark">↗</span><span><b>Early-stage study</b><br />Not a permit or legal opinion.</span></div>
        </aside>
        <section className="main-panel">
          <div className="map-wrap" ref={mapEl} aria-label="Three-dimensional map of Sukhumvit 31, Bangkok">
            <div className="map-chip"><span className="chip-dot" />SUKHUMVIT 31 <span>·</span> WATTHANA</div>
            <div className="map-tools"><button className={`map-tool ${is3d ? 'active' : ''}`} title="3D map" aria-label="Toggle 3D map" aria-pressed={is3d} onClick={() => { const next = !is3d; setIs3d(next); mapRef.current?.easeTo({ pitch: next ? 54 : 0, duration: 600 }) }}><Layers3 size={16} /></button><button className={`map-tool ${measureMode ? 'active' : ''}`} title="Measure" aria-label="Measure distance" aria-pressed={measureMode} onClick={() => { setMeasureMode(!measureMode); setMeasurePts([]) }}><Ruler size={16} /></button><button className="map-tool" title="Compass" aria-label="Reset north" onClick={() => mapRef.current?.easeTo({ bearing: 0, duration: 600 })}><Compass size={16} /></button></div>
            <div className="map-legend"><span className="legend-outline" /> Plot boundary <span className="legend-fill" /> Buildable envelope</div>
            {measureMode && <div className="measure-chip"><span>{measurePts.length === 2 ? `${number(distanceMeters(measurePts[0], measurePts[1]))} m` : 'Click two points on the map'}</span><button className="text-btn" onClick={() => setMeasurePts([])}>Clear</button></div>}
            <button className="fullscreen" aria-label="Expand map" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else void mapEl.current?.parentElement?.requestFullscreen().catch(() => {}) }}><Expand size={15} /></button>
          </div>
          <div className="results">
            <div className="result-heading"><div><span className="eyebrow">MASSING STUDY / 3 SCENARIOS</span><h2>What could fit here?</h2></div><div className="result-meta"><span className="sync"><i /> LIVE MODEL</span><span className="vertical-line" /><span>Built on {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span></div></div>
            <div className="design-list">{designs.map((d) => { const open = Math.max(0, plotArea - d.footprint); const min = d.gfa * rules.osr / 100; const roadOk = road >= (d.gfa > 30000 ? 18 : 10) && frontage >= 12; const ok = d.gfa <= maxGfa && open >= min && roadOk; return <button key={d.id} className={`design-card ${active === d.id ? 'selected' : ''}`} onClick={() => setPreset(d.id)}><div className="design-number">{d.no}</div><div className="design-info"><span className="design-kind">{d.kind}</span><b>{d.name}</b><span className="design-note">{d.note}</span></div><div className="design-stats"><div><b>{d.floors}</b><span>HEIGHT</span></div><div><b>{number(d.gfa)} m²</b><span>GFA</span></div></div><div className="design-status"><span className="check">{ok ? '✓' : '!'}</span><span>{ok ? '3 / 3' : 'CHECK'}</span></div><div className="mini-mass" style={{ '--mass-color': d.color } as React.CSSProperties}><i /><i /><i /><i /><i /></div></button> })}</div>
            <div className="detail-strip"><div className="detail-title"><Sparkles size={15} /><b>{design.name}</b><span>SELECTED CONCEPT</span></div><div className="checks"><span><i>{designChecks[0] ? '✓' : '!'}</i> FAR · {number(design.gfa)} / {number(maxGfa)} m²</span><span><i>{designChecks[1] ? '✓' : '!'}</i> OSR · {number(designOpen)} / {number(requiredOpen)} m²</span><span><i>{designChecks[2] ? '✓' : '!'}</i> MR33 · {number(road)} / {requiredRoadWidth} m; frontage {number(frontage)} / 12 m</span><span>Permeable reserve · {number(designOpen * 0.5)} m² (50% open)</span><span>MR55 clear · {mr55Clearance(height).toFixed(1)} m assumed</span></div><button className="details-btn" onClick={() => document.querySelector('.calc-note')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })}>{passed} / 3 checks <span>→</span></button></div>
            <div className="calc-note"><span>*</span> OSR check uses open plot area after a schematic footprint allowance; half of that open area is reserved as permeable planting per the 2013 plan. This does not verify required planting quality or statutory minimum open-space rules. For these high-rise concepts, the massing envelope applies at least 6 m to every parcel edge (MR33); MR55 height-based clearance may also apply and is separately shown. MR33 requires a continuous qualifying public-road route, ≥12 m frontage, and a 12 m-wide access strip; the selected edge and road width are assumptions. <a href="https://download.asa.or.th/03media/04law/cpa/mr56-bma.pdf" target="_blank" rel="noreferrer">2013 plan text ↗</a><a href="https://download.asa.or.th/03media/04law/cba/mr/mr35-33-upd69.pdf" target="_blank" rel="noreferrer">MR33 access ↗</a><a href="https://download.asa.or.th/03media/04law/cba/mr/mr43-55-upd68.pdf" target="_blank" rel="noreferrer">MR55/68 setbacks ↗</a></div>
          </div>
        </section>
      </div>
    </main>
  )
}

export default App

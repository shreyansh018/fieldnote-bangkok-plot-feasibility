# Fieldnote — Bangkok plot feasibility

An early-stage feasibility prototype for a sample parcel in Sukhumvit 31,
Watthana. It pairs a MapLibre / OpenFreeMap 3D context map with editable parcel
geometry, indicative zoning arithmetic, and three massing concepts.

## Run locally

```sh
npm install
npm run dev
```

`npm run build` runs the TypeScript project build and Vite production build.

## Calculation notes

- **Sample zone:** ย.10, high-density residential, under Bangkok's 2013
  comprehensive plan. The app does not perform a parcel-level zoning lookup.
- **FAR:** maximum gross floor area is parcel area × 8.
- **OSR:** the minimum open-space screen is gross floor area × 4%. The concept
  estimate treats plot area minus one modeled floor plate as open area.
- **Permeable area:** 50% of modeled open area is reserved for planting, as
  required in the zone text. Planting quality and legal definitions are not
  validated.
- **Concept quantities:** each scenario's GFA is a fraction of the FAR ceiling;
  floor count is illustrative and plate area is GFA divided by floors.
- **Road access:** for these concepts, taller than 23 m, the check uses a
  10 m public-road width through 30,000 m² GFA and 18 m above it, plus an
  assumed road-facing plot edge of at least 12 m. Road continuity, right-of-way,
  access-strip width and fire access are not verified.
- **Massing envelope:** an illustrative 6 m inward buffer is used for the
  high-rise concepts. It is not a surveyed setback plan. Other facade,
  boundary, height, parking, access, fire-safety, use-table, overlay and
  statutory open-space conditions can further constrain a project.
- **Persistence:** parcel, road, program and selected concept are stored in
  browser local storage on the current device.

All outputs are screening estimates, not an approval, permit determination or
legal opinion. Confirm parcel boundaries and current rules with qualified local
professionals and authorities before relying on any result.

## Sources

- Bangkok Comprehensive Plan B.E. 2556 (2013), Gazette text hosted by the
  Association of Siamese Architects:
  <https://download.asa.or.th/03media/04law/cpa/mr56-bma.pdf>
- Ministerial Regulation No. 33, as amended, building access provisions:
  <https://download.asa.or.th/03media/04law/cba/mr/mr35-33-upd69.pdf>
- Ministerial Regulation No. 55, as amended, building clearance provisions:
  <https://download.asa.or.th/03media/04law/cba/mr/mr43-55-upd68.pdf>
- OpenFreeMap Liberty style and OpenStreetMap-derived context:
  <https://tiles.openfreemap.org/styles/liberty>

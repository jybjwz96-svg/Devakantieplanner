# De Vakantieplanners

Gratis vakantieplanner: kies kamperen, wintersport of strandvakantie en krijg een slimme paklijst en planning die zich aanpast aan je gezelschap.

- Next.js (App Router) + Tailwind, geen database of account nodig.
- Planningen worden bewaard in de browser (localStorage); delen gaat via een link met de planning na de `#`.
- Alle vakantietypes, paklijsten en tijdlijnen staan in `src/lib/trips.ts`.
- Partnerlinks (bol, Amazon) in `src/lib/affiliate.ts`.
- Draait op Vercel: elke push naar `main` gaat automatisch online.

```
npm run dev        # lokaal draaien
npm test           # tests
npm run typecheck  # typecontrole
```

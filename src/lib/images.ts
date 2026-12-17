/**
 * Fotografie van Pexels (gratis te gebruiken, ook commercieel: https://www.pexels.com/license/).
 * Elke foto is met de hand gekozen en bekeken. Pexels levert ze in elke gewenste breedte, gecomprimeerd.
 */
export interface Img {
  id: number;
  alt: string;
  /** CSS object-position, als het onderwerp niet in het midden staat */
  pos?: string;
}

export const IMAGES = {
  hero: { id: 15679073, alt: "Tropisch strand met helderblauw water en een eilandje met palmbomen", pos: "50% 60%" },
  heroAlt: { id: 19040260, alt: "Tenten aan een bergmeer in de Alpen bij zonsondergang" },
  kamperen: { id: 34078477, alt: "Gele tent aan een bergmeer met hoge bergtoppen", pos: "50% 70%" },
  strandvakantie: { id: 28408486, alt: "Wit zandstrand met turquoise zee" },
  wintersport: { id: 16037999, alt: "Skipiste in de besneeuwde Alpen" },
  roadtrip: { id: 16762011, alt: "Auto op een bochtige bergweg tussen de bossen" },
  stedentrip: { id: 2901211, alt: "Vakwerkhuizen langs een gracht in Colmar in de avond" },
  vliegvakantie: { id: 31317103, alt: "Uitzicht vanuit het vliegtuig op de vleugel en de kust" },
  camper: { id: 29056120, alt: "Klassieke camper voor besneeuwde bergen" },
  gezinsvakantie: { id: 30225585, alt: "Gezin met twee kinderen op een zonnig strand" },
  "weekendje-weg": { id: 30750590, alt: "Houten vakantiehuisje met terras in het bos" },
  festival: { id: 15203359, alt: "Menigte voor een verlicht podium op een zomerfestival" },
  onderweg: { id: 7669214, alt: "Gezin pakt spullen uit de auto voor een dagje uit" },
  kamperenFrankrijk: { id: 13713026, alt: "Tenten aan een bergmeer bij Barèges in de Franse Pyreneeën" },
  kampeerkeuken: { id: 6271476, alt: "Eieren bakken op een gasstel op de camping, naast de tent en de auto" },
  camping: { id: 12944851, alt: "Twee rode campingstoelen bij een kampvuur aan het water" },
  comfort: { id: 4004226, alt: "Reistassen en organizers netjes uitgestald" },
  kinderen: { id: 6300862, alt: "Twee kinderen op de achterbank tijdens een autorit" },
  strand: { id: 31752572, alt: "Strand met parasols en een strandtent aan zee" },
} satisfies Record<string, Img>;

export type ImageKey = keyof typeof IMAGES;

export const pexels = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const typeImage = (slug: string): Img => (IMAGES as Record<string, Img>)[slug] ?? IMAGES.hero;

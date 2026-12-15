import { Photo } from "@/components/Photo";
import { typeImage } from "@/lib/images";

/** Sfeerfoto per vakantietype (vroeger een illustratie; de naam is gebleven zodat alles blijft werken). */
export function Scene({ type, className = "", label, sizes, priority }: { type: string; className?: string; label?: string; sizes?: string; priority?: boolean }) {
  const img = typeImage(type);
  return <Photo img={img} className={className} sizes={sizes} priority={priority} alt={label ? img.alt : ""} />;
}

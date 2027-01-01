import { Star } from 'lucide-react';

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`relative grid h-9 w-9 place-items-center rounded-[10px] ${dark ? 'bg-ivory text-ink' : 'bg-ink text-ivory'}`}>
        <span className="display text-[17px] font-extrabold leading-none">D</span>
        <span className="absolute right-[5px] top-[5px] h-[5px] w-[5px] rounded-full bg-clay" />
      </span>
      <span className={`display text-[21px] font-bold ${dark ? 'text-ivory' : 'text-ink'}`}>DormEase</span>
    </span>
  );
}

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= value ? 'fill-clay text-clay' : 'text-muted/50'} strokeWidth={1.8} />
      ))}
    </span>
  );
}

import Image from "next/image";
import { Clock, Leaf, Truck } from "lucide-react";

export function AuthShell({ heading, text, children }: { heading: string; text: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[620px] lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-soft pt-14 lg:flex">
        <div className="px-12">
          <h2 className="text-4xl font-bold leading-tight text-primary">{heading}</h2>
          <p className="mb-6 mt-3 max-w-sm text-muted-foreground">{text}</p>
          <ul className="space-y-3 font-medium">
            {[[Truck, "Free delivery or easy pickup"], [Leaf, "100% organic, handpicked produce"], [Clock, "Pay within 5 minutes of ordering"]].map(([I, t]) => { const Icon = I as typeof Truck; return <li key={t as string} className="flex items-center gap-3"><Icon className="size-5 text-primary" />{t as string}</li>; })}
          </ul>
        </div>
        <Image src="/images/hero.jpg" alt="" width={471} height={295} className="mt-6 w-full [mask-image:linear-gradient(to_bottom,transparent,black_28%),linear-gradient(to_right,transparent,black_22%)] [mask-composite:intersect]" />
      </div>
      <div className="grid place-items-center px-5 py-12"><div className="w-full max-w-md">{children}</div></div>
    </div>
  );
}

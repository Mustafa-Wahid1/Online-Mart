import * as React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Classes for the wrapper (width etc.), e.g. "w-full sm:w-72". */
  wrapperClassName?: string;
}

/** Text input with a leading search icon. Pass `aria-label` for accessibility. */
export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(({ wrapperClassName, className, ...p }, ref) => (
  <div className={cn("relative", wrapperClassName)}>
    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    <Input ref={ref} className={cn("pl-9", className)} {...p} />
  </div>
));
SearchInput.displayName = "SearchInput";

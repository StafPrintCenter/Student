import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ListSearchBarProps {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  className?: string;
}

export function ListSearchBar({
  value,
  placeholder,
  onChange,
  onSearch,
  className,
}: ListSearchBarProps) {
  return (
    <form
      className={`flex w-full gap-2 ${className ?? ""}`}
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
    >
      <Input
        aria-label={placeholder}
        className="min-w-0 flex-1"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <Button type="submit">
        <Search className="size-4" /> Rechercher
      </Button>
    </form>
  );
}

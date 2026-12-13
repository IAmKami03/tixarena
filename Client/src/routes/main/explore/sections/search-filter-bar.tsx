import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup } from "@/components/ui/toggle-group";
import type { EventsFilters } from "@/features/events/types";

const SORT_OPTIONS: {
  label: string;
  value: EventsFilters["sort"] | "trending";
}[] = [
  { label: "Trending", value: "trending" },
  { label: "Date", value: "date" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
];

const NIGERIAN_STATES = [
  'All locations',
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'Gombe', 'Imo', 'Jigawa',
  'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger',
  'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe',
  'Zamfara', 'FCT (Abuja)',
] as const

// Backend does a case-insensitive substring match on venue.city (see
// listPublicEvents), so 'Lagos' still matches a venue.city of 'Ikeja, Lagos'
// — the dropdown value doesn't need to be an exact match for the filter to work.
const CITY_VALUES = NIGERIAN_STATES.map(s => (s === 'All locations' ? 'all' : s))

interface SearchFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  city: string;
  onCityChange: (value: string) => void;
  type: EventsFilters["type"] | "all";
  onTypeChange: (value: EventsFilters["type"] | "all") => void;
  sort: EventsFilters["sort"] | "trending";
  onSortChange: (value: EventsFilters["sort"] | "trending") => void;
}

export function SearchFilterBar({
  search,
  onSearchChange,
  city,
  onCityChange,
  type,
  onTypeChange,
  sort,
  onSortChange,
}: SearchFilterBarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative w-full lg:max-w-sm">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search events, artists, venues"
          className="pl-9"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={city}
          onValueChange={(value: unknown) => onCityChange(value as string)}
        >
          <SelectTrigger>
            {/* Base UI's <Select.Value> renders the raw `value` (e.g.
                "all") unless resolved explicitly — the children-as-function
                form is what maps it back to the matching option's label
                ("All locations") instead. */}
            <SelectValue>
              {(value: string) => NIGERIAN_STATES[CITY_VALUES.indexOf(value as (typeof CITY_VALUES)[number])] ?? 'All locations'}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {NIGERIAN_STATES.map((label, i) => (
              <SelectItem key={label} value={CITY_VALUES[i]}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <ToggleGroup
          value={[type ?? "all"]}
          onValueChange={(value: string[]) =>
            onTypeChange((value[0] as typeof type) ?? "all")
          }
        >
          <Toggle value="all">All</Toggle>
          <Toggle value="free">Free</Toggle>
          <Toggle value="paid">Paid</Toggle>
        </ToggleGroup>

        <Select
          value={sort}
          onValueChange={(value: unknown) =>
            onSortChange(value as EventsFilters["sort"] | "trending")
          }
        >
          <SelectTrigger>
            <span className="text-muted-foreground">Sort:</span>
            <SelectValue>
              {(value: string) => SORT_OPTIONS.find(option => option.value === value)?.label ?? 'Trending'}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value as string}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

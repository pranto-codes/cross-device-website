import { Search } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { filterCampaigns, type CampaignFilters } from "@/lib/platform/logic";
import { usePlatform } from "@/lib/platform/store";
import { CATEGORIES } from "@/lib/platform/types";
import { CampaignCard } from "./campaign-card";

export const exploreSearch = z.object({
  q: z.string().default("").catch(""),
  category: z.string().default("all").catch("all"),
  deadline: z.string().default("any").catch("any"),
  goal: z.string().default("any").catch("any"),
  status: z.string().default("open").catch("open"),
  sort: z.string().default("ending").catch("ending"),
});
export const exploreDefaults: CampaignFilters = {
  q: "",
  category: "all",
  deadline: "any",
  goal: "any",
  status: "open",
  sort: "ending",
};

const filters: {
  key: Exclude<keyof CampaignFilters, "q">;
  label: string;
  options: [string, string][];
}[] = [
  {
    key: "category",
    label: "Category",
    options: [["all", "All categories"], ...CATEGORIES.map((c): [string, string] => [c, c])],
  },
  {
    key: "deadline",
    label: "Deadline",
    options: [
      ["any", "Any deadline"],
      ["14", "Within 14 days"],
      ["30", "Within 30 days"],
      ["60", "Within 60 days"],
    ],
  },
  {
    key: "goal",
    label: "Funding goal",
    options: [
      ["any", "Any goal"],
      ["small", "Up to 3,000"],
      ["medium", "3,001 to 7,000"],
      ["large", "Over 7,000"],
    ],
  },
  {
    key: "status",
    label: "Status",
    options: [
      ["open", "All open"],
      ["raising", "Still raising"],
      ["funded", "Goal reached"],
    ],
  },
  {
    key: "sort",
    label: "Sort by",
    options: [
      ["ending", "Ending soonest"],
      ["raised", "Most raised"],
      ["goal", "Smallest goal"],
    ],
  },
];

export function Explore({
  value,
  onChange,
}: {
  value: CampaignFilters;
  onChange: (next: CampaignFilters) => void;
}) {
  const results = filterCampaigns(usePlatform().campaigns, value);
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[1.6fr_repeat(5,1fr)]">
        <label className="relative col-span-2 lg:col-span-1">
          <span className="mb-1 block text-sm font-semibold">Search</span>
          <Search
            className="absolute bottom-3 left-3 size-5 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Title or creator"
            value={value.q}
            onChange={(e) => onChange({ ...value, q: e.target.value })}
            className="pl-10"
          />
        </label>
        {filters.map((f) => (
          <div key={f.key} className="min-w-0 last:col-span-2 lg:last:col-span-1">
            <span id={`filter-${f.key}`} className="mb-1 block text-sm font-semibold">
              {f.label}
            </span>
            <Select value={value[f.key]} onValueChange={(v) => onChange({ ...value, [f.key]: v })}>
              <SelectTrigger aria-labelledby={`filter-${f.key}`}>
                <SelectValue placeholder={f.options[0]?.[1]} />
              </SelectTrigger>
              <SelectContent>
                {f.options.map(([v, l]) => (
                  <SelectItem key={v} value={v}>
                    {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>
      <p className="mb-5 mt-6 text-muted-foreground" aria-live="polite">
        {results.length} {results.length === 1 ? "campaign" : "campaigns"} open for contributions
      </p>
      {results.length ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((c) => (
            <CampaignCard key={c.id} campaign={c} />
          ))}
        </div>
      ) : (
        <div className="rounded-md border bg-card px-6 py-14 text-center">
          <h2 className="text-2xl font-bold">No campaign matches those filters</h2>
          <Button variant="outline" className="mt-5" onClick={() => onChange(exploreDefaults)}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}

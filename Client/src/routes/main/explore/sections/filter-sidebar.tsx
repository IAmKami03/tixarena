import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { useCategories } from '@/features/events/use-events'
import type { EventsFilters } from '@/features/events/types'
import { PRICE_OPTIONS, type PriceOptionValue } from './price-options'

// UI-facing option lists. Values map to what the backend accepts —
// see getDateRangeForWhen / the minPrice filter in event.controller.ts.
const WHEN_OPTIONS: { label: string; value: EventsFilters['when'] | 'any' }[] = [
  { label: 'Any time', value: 'any' },
  { label: 'Today', value: 'today' },
  { label: 'This weekend', value: 'this-weekend' },
  { label: 'This week', value: 'this-week' },
  { label: 'This month', value: 'this-month' },
]

interface FilterSidebarProps {
  selectedCategoryIds: string[]
  onCategoryToggle: (categoryId: string) => void
  // Mobile dropdown's single-select "pick one category" action — see
  // MobileFilterDropdowns below. Kept separate from onCategoryToggle
  // (desktop's multi-select checkbox toggle) rather than reusing it,
  // since replacing a selection and toggling one entry in/out are
  // different operations even though they touch the same state.
  onCategorySelect: (categoryId: string | 'all') => void
  when: EventsFilters['when'] | 'any'
  onWhenChange: (when: EventsFilters['when'] | 'any') => void
  price: PriceOptionValue
  onPriceChange: (price: PriceOptionValue) => void
}

export function FilterSidebar({
  selectedCategoryIds,
  onCategoryToggle,
  onCategorySelect,
  when,
  onWhenChange,
  price,
  onPriceChange,
}: FilterSidebarProps) {
  const { data: categories, isLoading } = useCategories()

  return (
    <>
      <MobileFilterDropdowns
        categories={categories}
        selectedCategoryIds={selectedCategoryIds}
        onCategorySelect={onCategorySelect}
        when={when}
        onWhenChange={onWhenChange}
        price={price}
        onPriceChange={onPriceChange}
      />

      {/* Full checkbox/radio sidebar — kept for lg+ where there's room for
          it beside the grid. Below that, MobileFilterDropdowns above
          covers the same three filters as a compact dropdown row instead
          of this stacking on top of the results and pushing them down. */}
      <aside className="hidden w-full flex-col gap-6 lg:flex lg:w-64 lg:shrink-0">
        <div>
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Category</h3>
          <div className="mt-3 flex flex-col gap-3">
            {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
            {categories?.map(category => (
              <label key={category._id} className="flex cursor-pointer items-center justify-between gap-2.5 text-sm">
                <span className="flex items-center gap-2.5">
                  <Checkbox
                    checked={selectedCategoryIds.includes(category._id)}
                    onCheckedChange={() => onCategoryToggle(category._id)}
                  />
                  <span className="text-foreground">{category.name}</span>
                </span>
                <span className="text-xs text-muted-foreground">{category.eventCount ?? 0}</span>
              </label>
            ))}
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">When</h3>
          {/* 
            Fix: RadioGroup's onValueChange expects (value: unknown, ...) => void
            We accept unknown and cast it to the correct type.
          */}
          <RadioGroup
            value={when}
            onValueChange={(value: unknown) => onWhenChange(value as EventsFilters['when'] | 'any')}
            className="mt-3"
          >
            {WHEN_OPTIONS.map(option => (
              <Label key={option.value} className="flex cursor-pointer items-center gap-2.5 text-sm font-normal text-foreground">
                <RadioGroupItem value={option.value as string} />
                {option.label}
              </Label>
            ))}
          </RadioGroup>
        </div>

        <Separator />

        <div>
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Price</h3>
          {/* 
            Fix: Same as above – accept unknown then cast to PriceOptionValue
          */}
          <RadioGroup
            value={price}
            onValueChange={(value: unknown) => onPriceChange(value as PriceOptionValue)}
            className="mt-3"
          >
            {PRICE_OPTIONS.map(option => (
              <Label key={option.value} className="flex cursor-pointer items-center gap-2.5 text-sm font-normal text-foreground">
                <RadioGroupItem value={option.value} />
                {option.label}
              </Label>
            ))}
          </RadioGroup>
        </div>
      </aside>
    </>
  )
}

/**
 * Below lg:, the full checkbox/radio sidebar (below) would otherwise stack
 * on top of the results and push them halfway down the screen before
 * anyone sees an event — this replaces it with three compact dropdowns
 * instead, same three filters, laid out in a row like SearchFilterBar's
 * city/sort dropdowns right above it.
 *
 * Category is multi-select on desktop (checkboxes) but single-select here
 * — a dropdown that also has to represent "3 of 8 selected" doesn't fit
 * this space well, and picking one category at a time is the common case
 * on mobile anyway. Picking a new one here replaces the whole selection
 * rather than adding to it.
 */
function MobileFilterDropdowns({
  categories,
  selectedCategoryIds,
  onCategorySelect,
  when,
  onWhenChange,
  price,
  onPriceChange,
}: Omit<FilterSidebarProps, 'onCategoryToggle'> & { categories: { _id: string; name: string }[] | undefined }) {
  const selectedCategoryId = selectedCategoryIds[0] ?? 'all'
  const categoryLabel =
    selectedCategoryIds.length === 0
      ? 'Category'
      : selectedCategoryIds.length === 1
        ? (categories?.find(c => c._id === selectedCategoryIds[0])?.name ?? 'Category')
        : `${selectedCategoryIds.length} categories`

  return (
    <div className="grid grid-cols-3 gap-2 lg:hidden">
      <Select value={selectedCategoryId} onValueChange={(value: unknown) => onCategorySelect(value as string)}>
        <SelectTrigger className="w-full min-w-0">
          <SelectValue>{() => <span className="truncate">{categoryLabel}</span>}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All categories</SelectItem>
          {categories?.map(category => (
            <SelectItem key={category._id} value={category._id}>
              {category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={when} onValueChange={(value: unknown) => onWhenChange(value as EventsFilters['when'] | 'any')}>
        <SelectTrigger className="w-full min-w-0">
          <SelectValue>
            {(value: string) => <span className="truncate">{WHEN_OPTIONS.find(o => o.value === value)?.label ?? 'When'}</span>}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {WHEN_OPTIONS.map(option => (
            <SelectItem key={option.value} value={option.value as string}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={price} onValueChange={(value: unknown) => onPriceChange(value as PriceOptionValue)}>
        <SelectTrigger className="w-full min-w-0">
          <SelectValue>
            {(value: string) => <span className="truncate">{PRICE_OPTIONS.find(o => o.value === value)?.label ?? 'Price'}</span>}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {PRICE_OPTIONS.map(option => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
import * as Arr from '@ts-fns/stdlib/array';
import type { FC } from 'react';

import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface SelectOption {
  label: string;
  value: string;
}

interface OptionSelectProps {
  id: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  value: string;
}

/** A single-value Select over a flat list of options, labelled by the `FieldLabel` whose `htmlFor` is `id`. */
export const OptionSelect: FC<OptionSelectProps> = ({ id, onValueChange, options, placeholder, value }) => (
  <Select
    items={options}
    onValueChange={nextValue => {
      if (nextValue != null) {
        onValueChange(nextValue);
      }
    }}
    value={value}
  >
    <SelectTrigger className="w-full" id={id}>
      <SelectValue placeholder={placeholder} />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        {Arr.map(options, option => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
);

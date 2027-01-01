import { useId } from 'react';
import type { ChangeEvent, FC } from 'react';

import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

import type { CharacterFormValues } from './characterForm';

export interface CharacterFormFieldsProps {
  disabled?: boolean;
  onChange: (values: CharacterFormValues) => void;
  values: CharacterFormValues;
}

export const CharacterFormFields: FC<CharacterFormFieldsProps> = ({ disabled = false, onChange, values }) => {
  const fieldId = useId();

  const handleFieldChange =
    (field: keyof CharacterFormValues) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onChange({ ...values, [field]: event.target.value });
    };

  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor={`${fieldId}-name`}>Name</FieldLabel>
        <Input
          disabled={disabled}
          id={`${fieldId}-name`}
          onChange={handleFieldChange('name')}
          required
          value={values.name}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${fieldId}-level`}>Level</FieldLabel>
        <Input
          disabled={disabled}
          id={`${fieldId}-level`}
          min={1}
          onChange={handleFieldChange('level')}
          required
          type="number"
          value={values.level}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${fieldId}-armor-class`}>Armor Class</FieldLabel>
        <Input
          disabled={disabled}
          id={`${fieldId}-armor-class`}
          min={0}
          onChange={handleFieldChange('armorClass')}
          required
          type="number"
          value={values.armorClass}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${fieldId}-max-hit-points`}>Max Hit Points</FieldLabel>
        <Input
          disabled={disabled}
          id={`${fieldId}-max-hit-points`}
          min={1}
          onChange={handleFieldChange('maxHitPoints')}
          required
          type="number"
          value={values.maxHitPoints}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${fieldId}-notes`}>Notes</FieldLabel>
        <Textarea
          disabled={disabled}
          id={`${fieldId}-notes`}
          onChange={handleFieldChange('notes')}
          rows={3}
          value={values.notes}
        />
      </Field>
    </FieldGroup>
  );
};

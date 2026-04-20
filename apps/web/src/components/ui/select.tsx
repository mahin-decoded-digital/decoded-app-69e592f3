import * as React from 'react';
import { cn } from '@/lib/utils';

interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
}

interface SelectTriggerProps {
  className?: string;
  children?: React.ReactNode;
}

interface SelectValueProps {
  placeholder?: string;
}

interface SelectContentProps {
  children: React.ReactNode;
}

interface SelectItemProps {
  value: string;
  disabled?: boolean;
  children: React.ReactNode;
}

const SelectTrigger: React.FC<SelectTriggerProps> = () => null;
const SelectContent: React.FC<SelectContentProps> = () => null;
const SelectItem: React.FC<SelectItemProps> = () => null;
const SelectValue: React.FC<SelectValueProps> = () => null;

const SelectGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;

const Select = ({ value, defaultValue, onValueChange, children }: SelectProps) => {
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? '');
  const currentValue = value !== undefined ? value : internalValue;

  const childArray = React.Children.toArray(children) as React.ReactElement[];
  const triggerEl = childArray.find(
    (child) => React.isValidElement(child) && child.type === SelectTrigger
  ) as React.ReactElement<SelectTriggerProps> | undefined;
  const contentEl = childArray.find(
    (child) => React.isValidElement(child) && child.type === SelectContent
  ) as React.ReactElement<SelectContentProps> | undefined;

  const triggerClassName = triggerEl?.props?.className;
  let placeholder: string | undefined;

  if (triggerEl?.props?.children) {
    const triggerChildren = React.Children.toArray(triggerEl.props.children);
    const valueEl = triggerChildren.find(
      (child) => React.isValidElement(child) && child.type === SelectValue
    ) as React.ReactElement<SelectValueProps> | undefined;
    placeholder = valueEl?.props?.placeholder;
  }

  const items = contentEl ? React.Children.toArray(contentEl.props.children) : [];

  const options = items.map((child, index) => {
    if (!React.isValidElement(child) || child.type !== SelectItem) return null;
    const props = child.props as SelectItemProps;
    return (
      <option key={props.value ?? index} value={props.value} disabled={props.disabled}>
        {props.children}
      </option>
    );
  });

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextValue = event.target.value;
    if (value === undefined) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
  };

  return (
    <div className="relative w-full">
      <select
        value={currentValue}
        onChange={handleChange}
        className={cn(
          'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          triggerClassName
        )}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options}
      </select>
    </div>
  );
};

Select.displayName = 'Select';
SelectTrigger.displayName = 'SelectTrigger';
SelectContent.displayName = 'SelectContent';
SelectItem.displayName = 'SelectItem';
SelectValue.displayName = 'SelectValue';
SelectGroup.displayName = 'SelectGroup';

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
};
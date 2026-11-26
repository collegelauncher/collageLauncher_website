import React from "react";
import {
  Select as RadixSelect,
  SelectTrigger as RadixSelectTrigger,
  SelectValue as RadixSelectValue,
  SelectContent as RadixSelectContent,
  SelectItem as RadixSelectItem,
  SelectItemText as RadixSelectItemText,
  SelectSeparator as RadixSelectSeparator,
  SelectGroup as RadixSelectGroup,
  SelectLabel as RadixSelectLabel,
} from "@radix-ui/react-select";
import { ChevronDown } from "lucide-react";

export default function Select({
  label,
  error,
  options = [],
  className = "",
  value,
  onValueChange,
  ...props
}) {
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="text-sm font-medium text-gray-700 block">
          {label}
        </label>
      )}
      <RadixSelect
        value={value}
        onValueChange={onValueChange}
        className={className}
        {...props}
      >
        <RadixSelectTrigger
          className={`
            w-full bg-white border border-gray-300 text-gray-900 rounded-lg
            px-4 py-2.5 flex items-center justify-between gap-2
            focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500
            outline-none transition-all duration-200 text-sm
            disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed
            hover:border-gray-400
            ${error ? "border-red-500 focus:ring-red-500/20 focus:border-red-500" : ""}
          `}
        >
          <RadixSelectValue placeholder="Select an option" />
          <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-gray-500" />
        </RadixSelectTrigger>
        <RadixSelectContent
          position="popper"
          sideOffset={4}
          className="w-[var(--radix-select-trigger-width)] z-50 bg-white border border-gray-200 rounded-md shadow-lg p-1"
        >
          <RadixSelectGroup>
            {options.map((option, index) => (
              <React.Fragment key={index}>
                {option.isSeparator && (
                  <RadixSelectSeparator className="my-1" />
                )}
                {option.children && (
                  <RadixSelectGroup>
                    <RadixSelectLabel>{option.label}</RadixSelectLabel>
                    {option.children.map((child, childIndex) => (
                      <RadixSelectItem
                        key={childIndex}
                        value={child.value}
                        className="flex items-center w-full rounded-md px-2 py-1.5 text-sm text-gray-700 outline-none cursor-pointer focus:bg-primary-50 focus:text-primary-800"
                        disabled={child.disabled}
                      >
                        <RadixSelectItemText>{child.label}</RadixSelectItemText>
                      </RadixSelectItem>
                    ))}
                  </RadixSelectGroup>
                )}
                {!option.isSeparator && !option.children && (
                  <RadixSelectItem
                    key={index}
                    value={option.value}
                    className="flex items-center w-full rounded-md px-2 py-1.5 text-sm text-gray-700 outline-none cursor-pointer focus:bg-primary-50 focus:text-primary-800"
                    disabled={option.disabled}
                  >
                    <RadixSelectItemText>{option.label}</RadixSelectItemText>
                  </RadixSelectItem>
                )}
              </React.Fragment>
            ))}
          </RadixSelectGroup>
        </RadixSelectContent>
      </RadixSelect>
      {error && (
        <p className="text-xs text-red-600 font-medium">
          {error}
        </p>
      )}
    </div>
  );
}
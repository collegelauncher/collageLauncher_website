"use client";

import React from "react";
import Button from "./Button";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  MoreVertical,
  Check,
  Circle,
} from "lucide-react";

export const ActionButtons = ({
  primaryAction,
  secondaryActions,
  items,
  actions,
  className = "",
  buttonClassName = "",
}) => {
  const router = useRouter();
  const dropdownActions = secondaryActions || items || actions || [];

  return (
    <div
      className={`${className} flex flex-col sm:flex-row sm:items-center gap-3`}
    >
      {/* Primary Button */}
      {primaryAction && (
        <Button
          variant="primary"
          size="md"
          {...primaryAction.props}
          onClick={(e) => {
            e.stopPropagation();
            if (primaryAction.href) {
              router.push(primaryAction.href);
            } else if (primaryAction.onClick) {
              primaryAction.onClick(e);
            }
          }}
        >
          {primaryAction.label}
        </Button>
      )}

      {/* Dropdown */}
      {dropdownActions.length > 0 && (
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              onClick={(e) => e.stopPropagation()}
              className={`
                flex h-11 w-11 items-center justify-center
                rounded-xl border border-gray-200 bg-white
                shadow-sm transition-all duration-200
                hover:bg-gray-50 hover:shadow-md
                focus:outline-none focus:ring-2
                focus:ring-primary-500 focus:ring-offset-2
                ${buttonClassName}
              `}
            >
              <MoreVertical className="h-5 w-5 text-gray-700" />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              sideOffset={8}
              align="end"
              className="
                z-50 min-w-[250px]
                rounded-2xl border border-gray-200
                bg-white p-2 shadow-2xl
                animate-in fade-in zoom-in-95
              "
            >
              {dropdownActions.map((action, index) => (
                <React.Fragment key={index}>
                  {/* Separator */}
                  {action.type === "separator" && (
                    <DropdownMenu.Separator className="my-2 h-px bg-gray-200" />
                  )}

                  {/* Group */}
                  {action.type === "group" && (
                    <DropdownMenu.Group>
                      <DropdownMenu.Label className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        {action.label}
                      </DropdownMenu.Label>

                      {action.items?.map((item, itemIndex) => (
                        <DropdownItem key={itemIndex} item={item} />
                      ))}
                    </DropdownMenu.Group>
                  )}

                  {/* Checkbox */}
                  {action.type === "checkbox" && (
                    <DropdownMenu.CheckboxItem
                      checked={action.checked}
                      onCheckedChange={action.onCheckedChange}
                      className="
                        relative flex cursor-pointer items-center
                        rounded-xl px-3 py-3 text-sm font-medium
                        text-gray-700 outline-none transition-all
                        hover:bg-gray-100
                        focus:bg-primary-100 focus:text-primary-800
                      "
                    >
                      <span className="absolute left-3 flex items-center justify-center">
                        <DropdownMenu.ItemIndicator>
                          <Check className="h-5 w-5" />
                        </DropdownMenu.ItemIndicator>
                      </span>

                      <span className="pl-7">{action.label}</span>
                    </DropdownMenu.CheckboxItem>
                  )}

                  {/* Radio */}
                  {action.type === "radio" && (
                    <DropdownMenu.RadioGroup
                      value={action.value}
                      onValueChange={action.onValueChange}
                    >
                      {action.options?.map((option, optionIndex) => (
                        <DropdownMenu.RadioItem
                          key={optionIndex}
                          value={option.value}
                          className="
                            relative flex cursor-pointer items-center
                            rounded-xl px-3 py-3 text-sm font-medium
                            text-gray-700 outline-none transition-all
                            hover:bg-gray-100
                            focus:bg-primary-100 focus:text-primary-800
                          "
                        >
                          <span className="absolute left-3 flex items-center justify-center">
                            <DropdownMenu.ItemIndicator>
                              <Circle className="h-4 w-4 fill-current" />
                            </DropdownMenu.ItemIndicator>
                          </span>

                          <span className="pl-7">{option.label}</span>
                        </DropdownMenu.RadioItem>
                      ))}
                    </DropdownMenu.RadioGroup>
                  )}

                  {/* Submenu */}
                  {action.type === "submenu" && (
                    <DropdownMenu.Sub>
                      <DropdownMenu.SubTrigger
                        className="
                          flex cursor-pointer items-center
                          rounded-xl px-3 py-3 text-sm font-medium
                          text-gray-700 outline-none transition-all
                          hover:bg-gray-100
                          focus:bg-primary-100 focus:text-primary-800
                        "
                      >
                        {action.icon && (
                          <span className="mr-3 flex h-7 w-7 items-center justify-center text-gray-600">
                            {React.cloneElement(action.icon, {
                              className: "h-5 w-5",
                            })}
                          </span>
                        )}

                        {action.label}

                        <ChevronRight className="ml-auto h-5 w-5" />
                      </DropdownMenu.SubTrigger>

                      <DropdownMenu.Portal>
                        <DropdownMenu.SubContent
                          className="
                            z-50 min-w-[220px]
                            rounded-2xl border border-gray-200
                            bg-white p-2 shadow-2xl
                          "
                        >
                          {action.items?.map((subItem, subIndex) => (
                            <DropdownItem
                              key={subIndex}
                              item={subItem}
                            />
                          ))}
                        </DropdownMenu.SubContent>
                      </DropdownMenu.Portal>
                    </DropdownMenu.Sub>
                  )}

                  {/* Default Item */}
                  {(!action.type || action.type === "item") && (
                    <DropdownItem item={action} />
                  )}
                </React.Fragment>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      )}
    </div>
  );
};

/* Reusable Item */
const DropdownItem = ({ item }) => {
  return (
    <DropdownMenu.Item
      disabled={item.disabled}
      onSelect={item.onClick}
      className="
        flex cursor-pointer items-center
        rounded-xl px-3 py-3 text-sm font-medium
        text-gray-700 outline-none transition-all
        hover:bg-gray-100
        focus:bg-primary-100 focus:text-primary-800
        data-[disabled]:pointer-events-none
        data-[disabled]:opacity-50
      "
    >
      {/* Bigger Icons */}
      {item.icon && (
        <span className="mr-3 flex h-7 w-7 items-center justify-center text-gray-600">
          {React.cloneElement(item.icon, {
            className: "h-5 w-5",
          })}
        </span>
      )}

      {/* Label */}
      <span>{item.label}</span>

      {/* Shortcut */}
      {item.shortcut && (
        <span className="ml-auto text-xs font-medium tracking-wider text-gray-400">
          {item.shortcut}
        </span>
      )}
    </DropdownMenu.Item>
  );
};

export default ActionButtons;
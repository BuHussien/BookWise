"use client";
import { useState, useTransition } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuGroup } from "../ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { changeRole } from "@/lib/admin/actions/user";
import { toast } from "../ui/toast";

type EditableRole = "ADMIN" | "USER";
const EDITABLE_ROLES: readonly EditableRole[] = ["ADMIN", "USER"];

const isEditableRole = (value: string): value is EditableRole => (EDITABLE_ROLES as readonly string[]).includes(value);

interface MenuItem {
  value: string;
  label: string;
  bgColor: string;
  textColor: string;
}

interface Props {
  label: string;
  initialValue: string;
  items: MenuItem[];
  userId: string;
}

const Menu = ({ userId, label, initialValue, items }: Props) => {
  const [activeItem, setActiveItem] = useState(initialValue);
  const [isPending, startTransition] = useTransition();

  const handleItemClick = (value: string) => {
    if (!userId) {
      toast.add({ title: "Role not changed", description: "An error occurred while updating the role." });
      return;
    }

    const role = value.toUpperCase();
    if (!isEditableRole(role) || value === activeItem) return;

    const previous = activeItem;
    setActiveItem(value);

    startTransition(async () => {
      try {
        await changeRole({ userId, role });
        toast.add({ title: "Role changed", description: "Role changed successfully." });
      } catch {
        setActiveItem(previous);
        toast.add({ title: "Role not changed", description: "An error occurred while updating the role." });
      }
    });
  };

  const getItemStyle = (item: MenuItem) => cn("capitalize w-fit text-center text-sm font-medium px-5 py-1 rounded-full", item.bgColor, item.textColor);
  const activeMenuItem = items.find((item) => item.value === activeItem) || items[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger disabled={isPending} className={cn(getItemStyle(activeMenuItem), "outline-none ring-0 focus:ring-0")}>
        {activeMenuItem.label}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-36">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{label}</DropdownMenuLabel>
          <DropdownMenuSeparator className="mb-2" />
          {items.map((item) => (
            <DropdownMenuItem key={item.value} onClick={() => handleItemClick(item.value)}>
              <p className={cn(getItemStyle(item))}>{item.label}</p>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default Menu;
"use client";
import Menu, { type MenuItem } from "@/components/admin/Menu";
import { changeRole } from "@/lib/admin/actions/user";

const EDITABLE_ROLES = ["ADMIN", "USER"] as const;
type EditableRole = (typeof EDITABLE_ROLES)[number];
const isEditableRole = (value: string): value is EditableRole =>
  (EDITABLE_ROLES as readonly string[]).includes(value);

interface Props {
  userId: string;
  label: string;
  initialValue: string;
  items: MenuItem[];
}

const RoleMenu = ({ userId, label, initialValue, items }: Props) => (
  <Menu
    label={label}
    initialValue={initialValue}
    items={items}
    onSelect={async (value) => {
      const role = value.toUpperCase();
      if (!userId || !isEditableRole(role)) throw new Error("Invalid role change");
      await changeRole({ userId, role });
    }}
  />
);

export default RoleMenu;
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateUserRole } from "@/lib/actions/admin";

export function UserRoleSelect({
  userId,
  role,
}: {
  userId: string;
  role: "CUSTOMER" | "ADMIN";
}) {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);

  return (
    <Select
      value={role}
      disabled={saving}
      onValueChange={async (v) => {
        setSaving(true);
        const res = await updateUserRole(userId, v as "CUSTOMER" | "ADMIN");
        setSaving(false);
        if (res.ok) {
          toast.success("Đã cập nhật vai trò");
          router.refresh();
        } else toast.error("Lỗi cập nhật");
      }}
    >
      <SelectTrigger className="h-9 w-[140px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="CUSTOMER">Khách hàng</SelectItem>
        <SelectItem value="ADMIN">Quản trị</SelectItem>
      </SelectContent>
    </Select>
  );
}

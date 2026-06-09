import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { UserRoleSelect } from "@/components/admin/user-role-select";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true, pets: true } } },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Người dùng</h1>
        <p className="text-sm text-muted-foreground">{users.length} tài khoản</p>
      </div>

      <Card className="overflow-hidden border-border/60">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border/60 bg-muted/30 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="p-4 font-medium">Người dùng</th>
                  <th className="p-4 font-medium">Đơn</th>
                  <th className="p-4 font-medium">Thú cưng</th>
                  <th className="p-4 font-medium">Tham gia</th>
                  <th className="p-4 font-medium">Vai trò</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-border/40 last:border-0">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          {u.image && <AvatarImage src={u.image} alt="" />}
                          <AvatarFallback>
                            {u.name?.charAt(0).toUpperCase() ?? "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground">{u._count.orders}</td>
                    <td className="p-4 text-muted-foreground">{u._count.pets}</td>
                    <td className="p-4 text-xs text-muted-foreground">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="p-4">
                      <UserRoleSelect userId={u.id} role={u.role} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

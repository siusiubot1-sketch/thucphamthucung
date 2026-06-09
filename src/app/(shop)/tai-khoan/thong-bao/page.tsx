import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NotificationList } from "@/components/account/notification-list";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Thông báo" };

export default async function NotificationsPage() {
  const session = await auth();
  const notifications = await prisma.notification.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-5">
      <h2 className="font-display text-xl font-extrabold">Thông báo 🔔</h2>

      {notifications.length === 0 ? (
        <EmptyState
          emoji="🔔"
          title="Chưa có thông báo"
          description="Thông báo về đơn hàng, khuyến mãi & nhắc giao định kỳ sẽ hiện ở đây."
        />
      ) : (
        <NotificationList
          items={notifications.map((n) => ({
            id: n.id,
            type: n.type,
            title: n.title,
            body: n.body,
            link: n.link,
            isRead: n.isRead,
            createdAt: n.createdAt.toISOString(),
          }))}
        />
      )}
    </div>
  );
}

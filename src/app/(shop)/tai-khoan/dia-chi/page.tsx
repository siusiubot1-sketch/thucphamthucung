import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AddressBook } from "@/components/account/address-book";
import { AddressFormDialog } from "@/components/account/address-form-dialog";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sổ địa chỉ" };

export default async function AddressPage() {
  const session = await auth();
  const addresses = await prisma.address.findMany({
    where: { userId: session!.user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-extrabold">Sổ địa chỉ</h2>
        <AddressFormDialog />
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          emoji="📍"
          title="Chưa có địa chỉ"
          description="Thêm địa chỉ để đặt hàng nhanh hơn."
          action={<AddressFormDialog />}
        />
      ) : (
        <AddressBook addresses={addresses} />
      )}
    </div>
  );
}

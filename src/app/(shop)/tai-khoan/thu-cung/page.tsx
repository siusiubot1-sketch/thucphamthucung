import type { Metadata } from "next";
import type { Species, LifeStage } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getRecommendedProducts } from "@/lib/queries/catalog";
import { getWishlistIds } from "@/lib/actions/wishlist";
import { toCardData } from "@/lib/product-helpers";
import { PetCard } from "@/components/account/pet-card";
import { PetFormDialog } from "@/components/account/pet-form-dialog";
import { ProductGrid } from "@/components/product/product-card";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hồ sơ thú cưng" };

export default async function PetsPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [pets, wishedIds] = await Promise.all([
    prisma.pet.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
    }),
    getWishlistIds(),
  ]);

  // Lấy gợi ý sản phẩm cho từng bé
  const recommendations = await Promise.all(
    pets.map((p) =>
      getRecommendedProducts(
        p.species as Species,
        p.lifeStage as LifeStage,
        p.weightKg,
        4,
      ),
    ),
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold">Hồ sơ thú cưng</h2>
          <p className="text-sm text-muted-foreground">
            Thêm bé cưng để nhận gợi ý sản phẩm & khẩu phần phù hợp.
          </p>
        </div>
        <PetFormDialog />
      </div>

      {pets.length === 0 ? (
        <EmptyState
          emoji="🐾"
          title="Chưa có hồ sơ thú cưng nào"
          description="Tạo hồ sơ đầu tiên để PawFood gợi ý thức ăn & khẩu phần riêng cho bé."
          action={<PetFormDialog />}
        />
      ) : (
        <div className="space-y-8">
          {pets.map((pet, i) => {
            const recos = recommendations[i].map(toCardData);
            return (
              <div key={pet.id} className="space-y-4">
                <PetCard pet={pet} />
                {recos.length > 0 && (
                  <div>
                    <p className="mb-3 text-sm font-semibold text-muted-foreground">
                      🎁 Gợi ý cho <span className="text-primary">{pet.name}</span>
                    </p>
                    <ProductGrid products={recos} wishedIds={wishedIds} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

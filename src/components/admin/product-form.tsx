"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { upsertProduct, type ProductFormInput } from "@/lib/actions/admin";
import { SPECIES_LABELS, STAGE_LABELS, SPECIES_VALUES, STAGE_VALUES } from "@/lib/validations/pet";

interface Option {
  id: string;
  name: string;
  type?: string;
}

interface VariantRow {
  id?: string;
  name: string;
  sku: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  weightGram?: number | null;
  flavor?: string | null;
  kcalPer100g?: number | null;
}

interface ProductFormProps {
  brands: Option[];
  categories: Option[];
  product?: {
    id: string;
    name: string;
    slug: string;
    description: string;
    ingredients: string | null;
    feedingGuide: string | null;
    nutrition: Record<string, string>;
    brandId: string | null;
    categoryIds: string[];
    species: string[];
    lifeStage: string[];
    images: string[];
    minWeight: number | null;
    maxWeight: number | null;
    isActive: boolean;
    isFeatured: boolean;
    variants: VariantRow[];
  };
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "") // bỏ dấu tiếng Việt
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function ProductForm({ brands, categories, product }: ProductFormProps) {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);

  const [name, setName] = React.useState(product?.name ?? "");
  const [slug, setSlug] = React.useState(product?.slug ?? "");
  const [description, setDescription] = React.useState(product?.description ?? "");
  const [ingredients, setIngredients] = React.useState(product?.ingredients ?? "");
  const [feedingGuide, setFeedingGuide] = React.useState(product?.feedingGuide ?? "");
  const [brandId, setBrandId] = React.useState(product?.brandId ?? "");
  const [categoryIds, setCategoryIds] = React.useState<string[]>(product?.categoryIds ?? []);
  const [species, setSpecies] = React.useState<string[]>(product?.species ?? []);
  const [lifeStage, setLifeStage] = React.useState<string[]>(product?.lifeStage ?? []);
  const [imagesText, setImagesText] = React.useState((product?.images ?? []).join("\n"));
  const [minWeight, setMinWeight] = React.useState(product?.minWeight?.toString() ?? "");
  const [maxWeight, setMaxWeight] = React.useState(product?.maxWeight?.toString() ?? "");
  const [isActive, setIsActive] = React.useState(product?.isActive ?? true);
  const [isFeatured, setIsFeatured] = React.useState(product?.isFeatured ?? false);
  const [nutrition, setNutrition] = React.useState<{ k: string; v: string }[]>(
    product ? Object.entries(product.nutrition).map(([k, v]) => ({ k, v })) : [{ k: "", v: "" }],
  );
  const [variants, setVariants] = React.useState<VariantRow[]>(
    product?.variants ?? [{ name: "", sku: "", price: 0, stock: 0 }],
  );

  function toggle(list: string[], setList: (v: string[]) => void, id: string) {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload: ProductFormInput = {
      id: product?.id,
      name,
      slug: slug || slugify(name),
      description,
      ingredients,
      feedingGuide,
      nutrition: Object.fromEntries(
        nutrition.filter((n) => n.k.trim()).map((n) => [n.k, n.v]),
      ),
      brandId: brandId || null,
      categoryIds,
      species,
      lifeStage,
      images: imagesText.split("\n").map((s) => s.trim()).filter(Boolean),
      minWeight: minWeight ? Number(minWeight) : null,
      maxWeight: maxWeight ? Number(maxWeight) : null,
      isActive,
      isFeatured,
      variants: variants.map((v) => ({
        ...v,
        price: Number(v.price),
        stock: Number(v.stock),
        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
        weightGram: v.weightGram ? Number(v.weightGram) : null,
        kcalPer100g: v.kcalPer100g ? Number(v.kcalPer100g) : null,
      })),
    };

    const res = await upsertProduct(payload);
    setSaving(false);
    if (res.ok) {
      toast.success(product ? "Đã cập nhật sản phẩm" : "Đã thêm sản phẩm 🎉");
      router.push("/admin/san-pham");
      router.refresh();
    } else {
      toast.error(res.error || "Không lưu được");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card className="border-border/60">
            <CardContent className="space-y-4 p-5">
              <h2 className="font-display font-bold">Thông tin cơ bản</h2>
              <div className="space-y-1.5">
                <Label>Tên sản phẩm *</Label>
                <Input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!product) setSlug(slugify(e.target.value));
                  }}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Slug *</Label>
                <Input value={slug} onChange={(e) => setSlug(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Mô tả *</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[100px]"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Thành phần</Label>
                <Textarea value={ingredients} onChange={(e) => setIngredients(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Hướng dẫn khẩu phần</Label>
                <Textarea value={feedingGuide} onChange={(e) => setFeedingGuide(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          {/* Bảng dinh dưỡng */}
          <Card className="border-border/60">
            <CardContent className="space-y-3 p-5">
              <h2 className="font-display font-bold">Bảng dinh dưỡng</h2>
              {nutrition.map((row, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    placeholder="Chỉ tiêu (VD: Đạm thô)"
                    value={row.k}
                    onChange={(e) => {
                      const next = [...nutrition];
                      next[i].k = e.target.value;
                      setNutrition(next);
                    }}
                  />
                  <Input
                    placeholder="Giá trị (VD: 25%)"
                    value={row.v}
                    onChange={(e) => {
                      const next = [...nutrition];
                      next[i].v = e.target.value;
                      setNutrition(next);
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setNutrition(nutrition.filter((_, x) => x !== i))}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setNutrition([...nutrition, { k: "", v: "" }])}
              >
                <Plus className="size-4" /> Thêm dòng
              </Button>
            </CardContent>
          </Card>

          {/* Biến thể */}
          <Card className="border-border/60">
            <CardContent className="space-y-3 p-5">
              <h2 className="font-display font-bold">Biến thể & giá *</h2>
              {variants.map((v, i) => (
                <div key={i} className="rounded-2xl border border-border/60 p-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="Tên (Túi 1kg)"
                      value={v.name}
                      onChange={(e) => updateVariant(i, "name", e.target.value)}
                    />
                    <Input
                      placeholder="SKU"
                      value={v.sku}
                      onChange={(e) => updateVariant(i, "sku", e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Giá (VND)"
                      value={v.price || ""}
                      onChange={(e) => updateVariant(i, "price", e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Giá gốc (tuỳ chọn)"
                      value={v.compareAtPrice ?? ""}
                      onChange={(e) => updateVariant(i, "compareAtPrice", e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Tồn kho"
                      value={v.stock || ""}
                      onChange={(e) => updateVariant(i, "stock", e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="kcal/100g"
                      value={v.kcalPer100g ?? ""}
                      onChange={(e) => updateVariant(i, "kcalPer100g", e.target.value)}
                    />
                  </div>
                  {variants.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="mt-2 text-destructive"
                      onClick={() => setVariants(variants.filter((_, x) => x !== i))}
                    >
                      <Trash2 className="size-4" /> Xoá biến thể
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setVariants([...variants, { name: "", sku: "", price: 0, stock: 0 }])
                }
              >
                <Plus className="size-4" /> Thêm biến thể
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Cột phải */}
        <div className="space-y-5">
          <Card className="border-border/60">
            <CardContent className="space-y-4 p-5">
              <h2 className="font-display font-bold">Hiển thị</h2>
              <div className="flex items-center justify-between">
                <Label>Đang bán</Label>
                <Switch checked={isActive} onCheckedChange={setIsActive} />
              </div>
              <div className="flex items-center justify-between">
                <Label>Nổi bật</Label>
                <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardContent className="space-y-3 p-5">
              <h2 className="font-display font-bold">Thương hiệu</h2>
              <Select value={brandId} onValueChange={setBrandId}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn thương hiệu" />
                </SelectTrigger>
                <SelectContent>
                  {brands.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardContent className="space-y-3 p-5">
              <h2 className="font-display font-bold">Loài phù hợp</h2>
              <div className="flex flex-wrap gap-2">
                {SPECIES_VALUES.map((s) => (
                  <label key={s} className="flex cursor-pointer items-center gap-1.5 text-sm">
                    <Checkbox
                      checked={species.includes(s)}
                      onCheckedChange={() => toggle(species, setSpecies, s)}
                    />
                    {SPECIES_LABELS[s]}
                  </label>
                ))}
              </div>
              <h2 className="pt-2 font-display font-bold">Giai đoạn</h2>
              <div className="flex flex-wrap gap-2">
                {STAGE_VALUES.map((s) => (
                  <label key={s} className="flex cursor-pointer items-center gap-1.5 text-sm">
                    <Checkbox
                      checked={lifeStage.includes(s)}
                      onCheckedChange={() => toggle(lifeStage, setLifeStage, s)}
                    />
                    {STAGE_LABELS[s]}
                  </label>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <div className="space-y-1.5">
                  <Label className="text-xs">Cân nặng tối thiểu (kg)</Label>
                  <Input
                    type="number"
                    value={minWeight}
                    onChange={(e) => setMinWeight(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Tối đa (kg)</Label>
                  <Input
                    type="number"
                    value={maxWeight}
                    onChange={(e) => setMaxWeight(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardContent className="space-y-3 p-5">
              <h2 className="font-display font-bold">Danh mục</h2>
              <div className="flex flex-col gap-2">
                {categories.map((c) => (
                  <label key={c.id} className="flex cursor-pointer items-center gap-2 text-sm">
                    <Checkbox
                      checked={categoryIds.includes(c.id)}
                      onCheckedChange={() => toggle(categoryIds, setCategoryIds, c.id)}
                    />
                    {c.name}
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardContent className="space-y-2 p-5">
              <h2 className="font-display font-bold">Ảnh sản phẩm</h2>
              <Label className="text-xs text-muted-foreground">
                Mỗi URL một dòng (Unsplash/S3…)
              </Label>
              <Textarea
                value={imagesText}
                onChange={(e) => setImagesText(e.target.value)}
                className="min-h-[100px] font-mono text-xs"
                placeholder="https://images.unsplash.com/..."
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="sticky bottom-4 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Huỷ
        </Button>
        <Button type="submit" disabled={saving} className="shadow-soft-lg">
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {product ? "Lưu thay đổi" : "Tạo sản phẩm"}
        </Button>
      </div>
    </form>
  );

  function updateVariant(i: number, key: keyof VariantRow, value: string) {
    setVariants((prev) => {
      const next = [...prev];
      next[i] = { ...next[i], [key]: value };
      return next;
    });
  }
}

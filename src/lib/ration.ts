/**
 * Logic GỢI Ý KHẨU PHẦN ăn theo hồ sơ thú cưng.
 * Dựa trên công thức năng lượng chuẩn: RER = 70 * (kg^0.75),
 * sau đó nhân hệ số hoạt động/giai đoạn sống để ra DER (kcal/ngày),
 * rồi quy ra gram thức ăn theo mật độ năng lượng của sản phẩm.
 *
 * Tách thuần hàm để dễ test (Phase 1) — UI dùng ở Phase 3.
 */

export type Species = "DOG" | "CAT" | "HAMSTER" | "BIRD" | "FISH" | "REPTILE";
export type LifeStage = "PUPPY" | "ADULT" | "SENIOR";

export interface RationInput {
  species: Species;
  /** Cân nặng hiện tại (kg). */
  weightKg: number;
  lifeStage: LifeStage;
  /** Đã triệt sản chưa (ảnh hưởng nhu cầu năng lượng). */
  neutered?: boolean;
  /** Mật độ năng lượng thức ăn (kcal/100g). Mặc định ~3500 kcal/kg = 350. */
  kcalPer100g?: number;
}

export interface RationResult {
  /** Nhu cầu năng lượng nghỉ (kcal/ngày). */
  rer: number;
  /** Nhu cầu năng lượng hằng ngày sau hệ số (kcal/ngày). */
  der: number;
  /** Lượng thức ăn khuyến nghị mỗi ngày (gram). */
  gramsPerDay: number;
  /** Số bữa/ngày gợi ý. */
  mealsPerDay: number;
  /** Lượng mỗi bữa (gram). */
  gramsPerMeal: number;
}

/** Hệ số DER theo giai đoạn sống & tình trạng — giá trị tham khảo lâm sàng. */
function activityFactor(stage: LifeStage, neutered: boolean): number {
  switch (stage) {
    case "PUPPY":
      return 2.5; // con non đang lớn cần nhiều năng lượng
    case "SENIOR":
      return 1.2;
    case "ADULT":
    default:
      return neutered ? 1.4 : 1.6;
  }
}

/** Số bữa/ngày hợp lý theo loài & giai đoạn. */
function mealsForStage(species: Species, stage: LifeStage): number {
  if (stage === "PUPPY") return species === "CAT" || species === "DOG" ? 3 : 4;
  if (species === "HAMSTER" || species === "BIRD" || species === "FISH") return 2;
  return 2;
}

/**
 * Tính khẩu phần khuyến nghị.
 * Lưu ý: chỉ áp dụng công thức RER/DER cho chó & mèo; các loài khác trả
 * ước lượng theo % trọng lượng cơ thể (an toàn, mang tính tham khảo).
 */
export function suggestRation(input: RationInput): RationResult {
  const { species, weightKg, lifeStage, neutered = false } = input;
  const kcalPer100g = input.kcalPer100g ?? 350;

  if (weightKg <= 0) {
    return { rer: 0, der: 0, gramsPerDay: 0, mealsPerDay: 0, gramsPerMeal: 0 };
  }

  const meals = mealsForStage(species, lifeStage);

  // Chó & mèo: dùng RER/DER chuẩn
  if (species === "DOG" || species === "CAT") {
    const rer = Math.round(70 * Math.pow(weightKg, 0.75));
    const der = Math.round(rer * activityFactor(lifeStage, neutered));
    const gramsPerDay = Math.round((der / kcalPer100g) * 100);
    return {
      rer,
      der,
      gramsPerDay,
      mealsPerDay: meals,
      gramsPerMeal: Math.round(gramsPerDay / meals),
    };
  }

  // Loài nhỏ khác: ước lượng theo % trọng lượng cơ thể/ngày
  const bodyWeightPercent: Record<Species, number> = {
    DOG: 0,
    CAT: 0,
    HAMSTER: 0.1, // ~10% trọng lượng
    BIRD: 0.12,
    FISH: 0.02,
    REPTILE: 0.03,
  };
  const gramsPerDay = Math.max(
    1,
    Math.round(weightKg * 1000 * bodyWeightPercent[species]),
  );

  return {
    rer: 0,
    der: 0,
    gramsPerDay,
    mealsPerDay: meals,
    gramsPerMeal: Math.round(gramsPerDay / meals),
  };
}

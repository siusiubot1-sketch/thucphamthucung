import { describe, it, expect } from "vitest";
import { suggestRation } from "@/lib/ration";

describe("suggestRation — gợi ý khẩu phần theo cân nặng thú cưng", () => {
  it("chó trưởng thành 10kg (chưa triệt sản) ra khẩu phần hợp lý", () => {
    const r = suggestRation({
      species: "DOG",
      weightKg: 10,
      lifeStage: "ADULT",
      neutered: false,
      kcalPer100g: 350,
    });
    // RER = 70 * 10^0.75 ≈ 394; DER = 394 * 1.6 ≈ 630
    expect(r.rer).toBe(394);
    expect(r.der).toBe(630);
    // gram/ngày = 630/350*100 = 180g
    expect(r.gramsPerDay).toBe(180);
    expect(r.mealsPerDay).toBe(2);
    expect(r.gramsPerMeal).toBe(90);
  });

  it("chó càng nặng thì khẩu phần càng nhiều (đơn điệu tăng)", () => {
    const small = suggestRation({ species: "DOG", weightKg: 5, lifeStage: "ADULT" });
    const big = suggestRation({ species: "DOG", weightKg: 20, lifeStage: "ADULT" });
    expect(big.gramsPerDay).toBeGreaterThan(small.gramsPerDay);
  });

  it("chó đã triệt sản ăn ít hơn chó chưa triệt sản (cùng cân nặng)", () => {
    const intact = suggestRation({ species: "DOG", weightKg: 10, lifeStage: "ADULT", neutered: false });
    const neutered = suggestRation({ species: "DOG", weightKg: 10, lifeStage: "ADULT", neutered: true });
    expect(neutered.der).toBeLessThan(intact.der);
  });

  it("chó con (puppy) cần nhiều năng lượng hơn trưởng thành", () => {
    const puppy = suggestRation({ species: "DOG", weightKg: 10, lifeStage: "PUPPY" });
    const adult = suggestRation({ species: "DOG", weightKg: 10, lifeStage: "ADULT" });
    expect(puppy.der).toBeGreaterThan(adult.der);
    expect(puppy.mealsPerDay).toBe(3);
  });

  it("mèo dùng công thức RER/DER", () => {
    const r = suggestRation({ species: "CAT", weightKg: 4, lifeStage: "ADULT", neutered: true });
    expect(r.rer).toBeGreaterThan(0);
    expect(r.gramsPerDay).toBeGreaterThan(0);
  });

  it("loài nhỏ (hamster) ước lượng theo % trọng lượng cơ thể", () => {
    const r = suggestRation({ species: "HAMSTER", weightKg: 0.12, lifeStage: "ADULT" });
    // 10% của 120g = 12g
    expect(r.gramsPerDay).toBe(12);
    expect(r.rer).toBe(0); // không dùng RER cho loài nhỏ
  });

  it("cân nặng <= 0 trả về 0 (tránh chia/ phép tính lỗi)", () => {
    const r = suggestRation({ species: "DOG", weightKg: 0, lifeStage: "ADULT" });
    expect(r.gramsPerDay).toBe(0);
    expect(r.gramsPerMeal).toBe(0);
  });

  it("mật độ năng lượng cao hơn -> cần ít gram hơn", () => {
    const low = suggestRation({ species: "DOG", weightKg: 10, lifeStage: "ADULT", kcalPer100g: 300 });
    const high = suggestRation({ species: "DOG", weightKg: 10, lifeStage: "ADULT", kcalPer100g: 400 });
    expect(high.gramsPerDay).toBeLessThan(low.gramsPerDay);
  });
});

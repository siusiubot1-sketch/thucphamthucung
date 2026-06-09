/**
 * Seed dữ liệu mẫu cho PawFood (tiếng Việt, giá VND).
 * Chạy: `npm run db:seed`
 */
import { PrismaClient, type Species, type LifeStage } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Ảnh Unsplash chất lượng cao (đã chọn ảnh thú cưng / thức ăn dễ thương)
const IMG = {
  dogFood:
    "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=800&q=80",
  dogFood2:
    "https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?w=800&q=80",
  catFood:
    "https://images.unsplash.com/photo-1606214174585-fe31582dc6ee?w=800&q=80",
  pate: "https://images.unsplash.com/photo-1585846416120-3a7df6c3b1f8?w=800&q=80",
  snack:
    "https://images.unsplash.com/photo-1583511655826-05700d52f4d9?w=800&q=80",
  vitamin:
    "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=800&q=80",
  hamster:
    "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=800&q=80",
  bird: "https://images.unsplash.com/photo-1452570053594-1b985d6ea890?w=800&q=80",
  fish: "https://images.unsplash.com/photo-1520301255226-bf5f144451c1?w=800&q=80",
  bowl: "https://images.unsplash.com/photo-1591946614720-90a587da4a36?w=800&q=80",
  litter:
    "https://images.unsplash.com/photo-1606220838315-056192d5e927?w=800&q=80",
  toy: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=800&q=80",
  collar:
    "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=800&q=80",
};

async function main() {
  console.log("🌱 Bắt đầu seed...");

  // Xoá dữ liệu cũ (theo thứ tự FK)
  await prisma.$transaction([
    prisma.review.deleteMany(),
    prisma.wishlist.deleteMany(),
    prisma.productVariant.deleteMany(),
    prisma.product.deleteMany(),
    prisma.category.deleteMany(),
    prisma.brand.deleteMany(),
    prisma.coupon.deleteMany(),
    prisma.pet.deleteMany(),
    prisma.blogPost.deleteMany(),
  ]);

  // -------------------- Thương hiệu --------------------
  const brandData = [
    { name: "Royal Canin", slug: "royal-canin" },
    { name: "SmartHeart", slug: "smartheart" },
    { name: "Pedigree", slug: "pedigree" },
    { name: "Whiskas", slug: "whiskas" },
    { name: "Me-O", slug: "me-o" },
    { name: "Ganador", slug: "ganador" },
    { name: "Catsrang", slug: "catsrang" },
    { name: "Ciao", slug: "ciao" },
    { name: "Tetra", slug: "tetra" },
    { name: "PawFood", slug: "pawfood" },
  ];
  await prisma.brand.createMany({ data: brandData });
  const brands = await prisma.brand.findMany();
  const brand = (slug: string) => brands.find((b) => b.slug === slug)!.id;

  // -------------------- Danh mục --------------------
  const speciesCats = [
    { name: "Chó", slug: "cho", icon: "🐶" },
    { name: "Mèo", slug: "meo", icon: "🐱" },
    { name: "Hamster", slug: "hamster", icon: "🐹" },
    { name: "Chim", slug: "chim", icon: "🐦" },
    { name: "Cá", slug: "ca", icon: "🐠" },
  ];
  const needCats = [
    { name: "Thức ăn hạt", slug: "thuc-an-hat", icon: "🦴" },
    { name: "Pate & ướt", slug: "pate", icon: "🥫" },
    { name: "Snack", slug: "snack", icon: "🍪" },
    { name: "Vitamin", slug: "vitamin", icon: "💊" },
    { name: "Phụ kiện", slug: "phu-kien", icon: "🎀" },
  ];

  await prisma.category.createMany({
    data: [
      ...speciesCats.map((c) => ({ ...c, type: "SPECIES" as const })),
      ...needCats.map((c) => ({ ...c, type: "NEED" as const })),
    ],
  });
  const cats = await prisma.category.findMany();
  const cat = (slug: string) => cats.find((c) => c.slug === slug)!.id;

  // -------------------- Sản phẩm --------------------
  type Variant = {
    name: string;
    sku: string;
    price: number;
    compareAtPrice?: number;
    stock: number;
    weightGram?: number;
    flavor?: string;
    kcalPer100g?: number;
  };
  type Seed = {
    name: string;
    slug: string;
    description: string;
    ingredients: string;
    nutrition: Record<string, string>;
    feedingGuide: string;
    species: Species[];
    lifeStage: LifeStage[];
    minWeight?: number;
    maxWeight?: number;
    image: string;
    brandSlug: string;
    cats: string[];
    featured?: boolean;
    rating: number;
    reviewCount: number;
    soldCount: number;
    variants: Variant[];
  };

  const P: Seed[] = [
    // ---- Thức ăn hạt cho chó ----
    {
      name: "Royal Canin Medium Adult — Hạt cho chó trưởng thành",
      slug: "royal-canin-medium-adult",
      description:
        "Thức ăn hạt cao cấp dành cho chó giống trung bình (11–25kg) từ 12 tháng tuổi. Công thức cân bằng giúp tiêu hóa khỏe, lông mượt, hệ miễn dịch vững vàng.",
      ingredients:
        "Thịt gia cầm, gạo, bột bắp, mỡ động vật, đạm thực vật thủy phân, củ cải đường, dầu cá, men vi sinh.",
      nutrition: { "Đạm thô": "25%", "Béo thô": "14%", "Xơ thô": "1.3%", "Độ ẩm": "9.5%", "Năng lượng": "366 kcal/100g" },
      feedingGuide:
        "Chó 15kg cho ăn khoảng 200g/ngày, chia 2 bữa. Điều chỉnh theo mức độ vận động.",
      species: ["DOG"],
      lifeStage: ["ADULT"],
      minWeight: 11,
      maxWeight: 25,
      image: IMG.dogFood,
      brandSlug: "royal-canin",
      cats: ["cho", "thuc-an-hat"],
      featured: true,
      rating: 4.8,
      reviewCount: 156,
      soldCount: 1240,
      variants: [
        { name: "Túi 1kg", sku: "RC-MA-1KG", price: 215000, compareAtPrice: 250000, stock: 40, weightGram: 1000, kcalPer100g: 366 },
        { name: "Túi 4kg", sku: "RC-MA-4KG", price: 760000, compareAtPrice: 850000, stock: 25, weightGram: 4000, kcalPer100g: 366 },
        { name: "Túi 15kg", sku: "RC-MA-15KG", price: 2350000, stock: 8, weightGram: 15000, kcalPer100g: 366 },
      ],
    },
    {
      name: "SmartHeart Adult — Hạt cho chó vị thịt bò",
      slug: "smartheart-adult-bo",
      description:
        "Thức ăn hạt giàu dinh dưỡng cho chó trưởng thành mọi giống, bổ sung Omega 3&6 cho da và lông khỏe mạnh.",
      ingredients: "Ngũ cốc, thịt bò, đạm gia cầm, dầu cá hồi, vitamin & khoáng chất.",
      nutrition: { "Đạm thô": "23%", "Béo thô": "10%", "Xơ thô": "4%", "Canxi": "1%" },
      feedingGuide: "Chó 10kg: ~160g/ngày chia 2 bữa.",
      species: ["DOG"],
      lifeStage: ["ADULT", "SENIOR"],
      image: IMG.dogFood2,
      brandSlug: "smartheart",
      cats: ["cho", "thuc-an-hat"],
      rating: 4.5,
      reviewCount: 89,
      soldCount: 870,
      variants: [
        { name: "Túi 1.5kg", sku: "SH-BO-15", price: 95000, stock: 60, weightGram: 1500, kcalPer100g: 340 },
        { name: "Túi 3kg", sku: "SH-BO-3", price: 175000, compareAtPrice: 195000, stock: 35, weightGram: 3000, kcalPer100g: 340 },
        { name: "Túi 10kg", sku: "SH-BO-10", price: 540000, stock: 12, weightGram: 10000, kcalPer100g: 340 },
      ],
    },
    {
      name: "Ganador Puppy — Hạt cho chó con",
      slug: "ganador-puppy",
      description:
        "Hạt mềm dễ nhai cho chó con đang lớn, bổ sung DHA hỗ trợ phát triển trí não và xương chắc khỏe.",
      ingredients: "Thịt gà, trứng, sữa, gạo, dầu cá, DHA, canxi.",
      nutrition: { "Đạm thô": "30%", "Béo thô": "16%", "DHA": "0.1%", "Canxi": "1.2%" },
      feedingGuide: "Chó con 2–4 tháng: chia 3–4 bữa nhỏ/ngày.",
      species: ["DOG"],
      lifeStage: ["PUPPY"],
      image: IMG.dogFood,
      brandSlug: "ganador",
      cats: ["cho", "thuc-an-hat"],
      featured: true,
      rating: 4.7,
      reviewCount: 64,
      soldCount: 520,
      variants: [
        { name: "Túi 1kg", sku: "GN-PUP-1", price: 88000, stock: 45, weightGram: 1000, kcalPer100g: 380 },
        { name: "Túi 3kg", sku: "GN-PUP-3", price: 235000, stock: 20, weightGram: 3000, kcalPer100g: 380 },
      ],
    },
    // ---- Pate chó ----
    {
      name: "Pedigree Pate vị bò & gan — Cho chó",
      slug: "pedigree-pate-bo-gan",
      description:
        "Pate thơm ngon mềm mịn, kích thích vị giác cho chó biếng ăn. Bổ sung nước giúp chó đủ ẩm.",
      ingredients: "Thịt bò, gan, ngũ cốc, vitamin E, khoáng chất.",
      nutrition: { "Đạm thô": "8%", "Béo thô": "5%", "Độ ẩm": "82%" },
      feedingGuide: "Dùng kèm hạt hoặc ăn riêng, 1–2 gói/ngày tùy cân nặng.",
      species: ["DOG"],
      lifeStage: ["ADULT", "PUPPY", "SENIOR"],
      image: IMG.pate,
      brandSlug: "pedigree",
      cats: ["cho", "pate"],
      rating: 4.4,
      reviewCount: 203,
      soldCount: 2100,
      variants: [
        { name: "Gói 80g", sku: "PD-PATE-80", price: 16000, stock: 200, weightGram: 80, flavor: "Bò & gan", kcalPer100g: 90 },
        { name: "Lốc 4 gói", sku: "PD-PATE-4X", price: 60000, compareAtPrice: 64000, stock: 80, weightGram: 320, flavor: "Bò & gan", kcalPer100g: 90 },
      ],
    },
    // ---- Snack chó ----
    {
      name: "Pedigree DentaStix — Snack sạch răng cho chó",
      slug: "pedigree-dentastix",
      description:
        "Thanh gặm giúp giảm 80% cao răng, hơi thở thơm hơn. Kết cấu chữ X làm sạch sâu kẽ răng.",
      ingredients: "Tinh bột ngũ cốc, glycerin, khoáng chất, chất xơ.",
      nutrition: { "Đạm thô": "8%", "Béo thô": "1.5%", "Xơ thô": "9%" },
      feedingGuide: "1 thanh/ngày cho chó trên 4 tháng tuổi.",
      species: ["DOG"],
      lifeStage: ["ADULT", "SENIOR"],
      image: IMG.snack,
      brandSlug: "pedigree",
      cats: ["cho", "snack"],
      rating: 4.6,
      reviewCount: 312,
      soldCount: 3400,
      variants: [
        { name: "Gói 7 thanh", sku: "PD-DS-7", price: 55000, stock: 120, weightGram: 110 },
        { name: "Hộp 28 thanh", sku: "PD-DS-28", price: 195000, compareAtPrice: 220000, stock: 40, weightGram: 440 },
      ],
    },
    {
      name: "Xương gặm da bò tự nhiên — PawFood",
      slug: "xuong-gam-da-bo",
      description:
        "Xương gặm 100% da bò sấy tự nhiên, không chất bảo quản. Giúp chó giải tỏa năng lượng & sạch răng.",
      ingredients: "100% da bò.",
      nutrition: { "Đạm thô": "80%", "Béo thô": "1%" },
      feedingGuide: "2–3 lần/tuần, giám sát khi chó gặm.",
      species: ["DOG"],
      lifeStage: ["ADULT", "PUPPY", "SENIOR"],
      image: IMG.snack,
      brandSlug: "pawfood",
      cats: ["cho", "snack"],
      rating: 4.3,
      reviewCount: 47,
      soldCount: 410,
      variants: [
        { name: "Gói 100g", sku: "PF-XUONG-100", price: 45000, stock: 90, weightGram: 100 },
        { name: "Gói 250g", sku: "PF-XUONG-250", price: 99000, stock: 50, weightGram: 250 },
      ],
    },
    // ---- Vitamin chó ----
    {
      name: "Vitamin canxi & khoáng cho chó — PawFood Calci+",
      slug: "vitamin-calci-cho",
      description:
        "Bổ sung canxi, phốt pho và vitamin D3 giúp xương khớp chắc khỏe, đặc biệt cho chó con và chó lớn tuổi.",
      ingredients: "Canxi carbonate, phốt pho, vitamin D3, kẽm.",
      nutrition: { "Canxi": "20%", "Phốt pho": "10%", "Vitamin D3": "2000 IU/100g" },
      feedingGuide: "1 viên/10kg thể trọng/ngày.",
      species: ["DOG"],
      lifeStage: ["PUPPY", "SENIOR"],
      image: IMG.vitamin,
      brandSlug: "pawfood",
      cats: ["cho", "vitamin"],
      rating: 4.5,
      reviewCount: 38,
      soldCount: 290,
      variants: [
        { name: "Hộp 150 viên", sku: "PF-CAL-150", price: 165000, stock: 60, weightGram: 150 },
      ],
    },
    // ---- Thức ăn hạt mèo ----
    {
      name: "Royal Canin Indoor — Hạt cho mèo trong nhà",
      slug: "royal-canin-indoor",
      description:
        "Công thức cho mèo sống trong nhà: kiểm soát mùi phân, giảm búi lông, duy trì cân nặng lý tưởng.",
      ingredients: "Đạm gia cầm, gạo, bột bắp, chất xơ tổng hợp, dầu cá, men vi sinh.",
      nutrition: { "Đạm thô": "27%", "Béo thô": "13%", "Xơ thô": "5%", "Năng lượng": "356 kcal/100g" },
      feedingGuide: "Mèo 4kg: ~55g/ngày chia 2–3 bữa.",
      species: ["CAT"],
      lifeStage: ["ADULT"],
      minWeight: 2,
      maxWeight: 6,
      image: IMG.catFood,
      brandSlug: "royal-canin",
      cats: ["meo", "thuc-an-hat"],
      featured: true,
      rating: 4.9,
      reviewCount: 421,
      soldCount: 5200,
      variants: [
        { name: "Túi 0.4kg", sku: "RC-IN-04", price: 95000, stock: 100, weightGram: 400, kcalPer100g: 356 },
        { name: "Túi 2kg", sku: "RC-IN-2", price: 420000, compareAtPrice: 470000, stock: 40, weightGram: 2000, kcalPer100g: 356 },
        { name: "Túi 4kg", sku: "RC-IN-4", price: 780000, stock: 18, weightGram: 4000, kcalPer100g: 356 },
      ],
    },
    {
      name: "Me-O Adult — Hạt cho mèo vị cá ngừ",
      slug: "me-o-adult-ca-ngu",
      description:
        "Thức ăn hạt cho mèo trưởng thành, bổ sung taurine cho tim & mắt khỏe, hỗ trợ giảm búi lông.",
      ingredients: "Cá ngừ, đạm gia cầm, ngũ cốc, taurine, vitamin.",
      nutrition: { "Đạm thô": "30%", "Béo thô": "9%", "Taurine": "0.1%" },
      feedingGuide: "Mèo 4kg: ~60g/ngày.",
      species: ["CAT"],
      lifeStage: ["ADULT"],
      image: IMG.catFood,
      brandSlug: "me-o",
      cats: ["meo", "thuc-an-hat"],
      rating: 4.4,
      reviewCount: 178,
      soldCount: 2600,
      variants: [
        { name: "Túi 350g", sku: "MEO-CN-350", price: 38000, stock: 150, weightGram: 350, kcalPer100g: 345 },
        { name: "Túi 1.2kg", sku: "MEO-CN-12", price: 120000, compareAtPrice: 135000, stock: 70, weightGram: 1200, kcalPer100g: 345 },
        { name: "Túi 7kg", sku: "MEO-CN-7", price: 590000, stock: 14, weightGram: 7000, kcalPer100g: 345 },
      ],
    },
    {
      name: "Catsrang — Hạt mèo Hàn Quốc vị cá hồi",
      slug: "catsrang-ca-hoi",
      description:
        "Hạt mèo nhập khẩu Hàn Quốc, hạt nhỏ vừa miệng, giàu đạm cá hồi cho lông óng mượt.",
      ingredients: "Cá hồi, đạm gia cầm, gạo lứt, dầu cá hồi, cranberry.",
      nutrition: { "Đạm thô": "31%", "Béo thô": "11%", "Độ ẩm": "9%" },
      feedingGuide: "Mèo trưởng thành 4kg: ~55–65g/ngày.",
      species: ["CAT"],
      lifeStage: ["ADULT", "PUPPY"],
      image: IMG.catFood,
      brandSlug: "catsrang",
      cats: ["meo", "thuc-an-hat"],
      rating: 4.6,
      reviewCount: 95,
      soldCount: 980,
      variants: [
        { name: "Túi 1kg (chia)", sku: "CR-CH-1", price: 105000, stock: 80, weightGram: 1000, kcalPer100g: 360 },
        { name: "Bao 5kg", sku: "CR-CH-5", price: 460000, compareAtPrice: 500000, stock: 22, weightGram: 5000, kcalPer100g: 360 },
      ],
    },
    // ---- Pate / ướt mèo ----
    {
      name: "Whiskas Pate vị cá ngừ — Cho mèo",
      slug: "whiskas-pate-ca-ngu",
      description:
        "Pate mèo mềm mịn vị cá ngừ, bổ sung độ ẩm cần thiết, hỗ trợ đường tiết niệu khỏe mạnh.",
      ingredients: "Cá ngừ, thịt & phụ phẩm động vật, taurine, vitamin.",
      nutrition: { "Đạm thô": "10%", "Béo thô": "4%", "Độ ẩm": "82%" },
      feedingGuide: "Mèo 4kg: 2–3 gói/ngày hoặc ăn kèm hạt.",
      species: ["CAT"],
      lifeStage: ["ADULT", "PUPPY", "SENIOR"],
      image: IMG.pate,
      brandSlug: "whiskas",
      cats: ["meo", "pate"],
      featured: true,
      rating: 4.7,
      reviewCount: 540,
      soldCount: 8900,
      variants: [
        { name: "Gói 80g", sku: "WK-PATE-80", price: 12000, stock: 400, weightGram: 80, flavor: "Cá ngừ", kcalPer100g: 85 },
        { name: "Lốc 12 gói", sku: "WK-PATE-12", price: 130000, compareAtPrice: 144000, stock: 60, weightGram: 960, flavor: "Cá ngừ", kcalPer100g: 85 },
      ],
    },
    {
      name: "Ciao Churu — Súp thưởng cho mèo vị cá ngừ sò điệp",
      slug: "ciao-churu-ca-ngu-so-diep",
      description:
        "Súp thưởng dạng kem siêu hấp dẫn, mèo nào cũng mê. Dùng để thưởng, làm thân hoặc bổ sung nước.",
      ingredients: "Cá ngừ, sò điệp, tinh bột, taurine, vitamin E.",
      nutrition: { "Đạm thô": "7%", "Béo thô": "0.2%", "Độ ẩm": "91%" },
      feedingGuide: "1–2 thanh/ngày như phần thưởng.",
      species: ["CAT"],
      lifeStage: ["ADULT", "PUPPY", "SENIOR"],
      image: IMG.pate,
      brandSlug: "ciao",
      cats: ["meo", "snack"],
      rating: 4.9,
      reviewCount: 760,
      soldCount: 12000,
      variants: [
        { name: "Thanh 14g", sku: "CIAO-14", price: 11000, stock: 500, weightGram: 14, kcalPer100g: 50 },
        { name: "Lốc 4 thanh", sku: "CIAO-4", price: 42000, stock: 120, weightGram: 56, kcalPer100g: 50 },
        { name: "Hộp 20 thanh", sku: "CIAO-20", price: 195000, compareAtPrice: 220000, stock: 45, weightGram: 280, kcalPer100g: 50 },
      ],
    },
    // ---- Vitamin mèo ----
    {
      name: "Gel dinh dưỡng Nutri-Plus — Bổ sung năng lượng cho mèo",
      slug: "nutri-plus-gel-meo",
      description:
        "Gel dinh dưỡng đậm đặc bổ sung vitamin & năng lượng cho mèo ốm, biếng ăn, sau ốm hoặc đang phục hồi.",
      ingredients: "Dầu cá, vitamin nhóm B, taurine, axit béo thiết yếu.",
      nutrition: { "Năng lượng": "550 kcal/100g", "Vitamin E": "cao", "Taurine": "có" },
      feedingGuide: "2–5cm gel/ngày tùy thể trạng.",
      species: ["CAT", "DOG"],
      lifeStage: ["ADULT", "SENIOR", "PUPPY"],
      image: IMG.vitamin,
      brandSlug: "pawfood",
      cats: ["meo", "vitamin"],
      rating: 4.8,
      reviewCount: 132,
      soldCount: 1500,
      variants: [
        { name: "Tuýp 120g", sku: "NP-GEL-120", price: 185000, stock: 70, weightGram: 120 },
      ],
    },
    // ---- Hamster ----
    {
      name: "Thức ăn tổng hợp cho Hamster — PawFood Mix",
      slug: "hamster-mix",
      description:
        "Hỗn hợp hạt, ngũ cốc, rau củ sấy cân bằng dinh dưỡng cho hamster, sóc, chuột lang. Thơm ngon, đa dạng.",
      ingredients: "Hạt kê, hướng dương, ngô, đậu, cà rốt sấy, hạt bí.",
      nutrition: { "Đạm thô": "16%", "Béo thô": "6%", "Xơ thô": "12%" },
      feedingGuide: "~1–2 thìa cà phê/ngày (khoảng 10% trọng lượng cơ thể).",
      species: ["HAMSTER"],
      lifeStage: ["ADULT", "PUPPY"],
      image: IMG.hamster,
      brandSlug: "pawfood",
      cats: ["hamster", "thuc-an-hat"],
      featured: true,
      rating: 4.6,
      reviewCount: 71,
      soldCount: 640,
      variants: [
        { name: "Hũ 500g", sku: "PF-HAM-500", price: 65000, stock: 90, weightGram: 500, kcalPer100g: 330 },
        { name: "Túi 1kg", sku: "PF-HAM-1", price: 115000, compareAtPrice: 130000, stock: 50, weightGram: 1000, kcalPer100g: 330 },
      ],
    },
    {
      name: "Cỏ Timothy khô — Cho hamster, thỏ, bọ ú",
      slug: "co-timothy",
      description:
        "Cỏ Timothy thơm tự nhiên giàu chất xơ, hỗ trợ tiêu hóa và mài răng cho thú gặm nhấm.",
      ingredients: "100% cỏ Timothy sấy khô.",
      nutrition: { "Xơ thô": "32%", "Đạm thô": "9%" },
      feedingGuide: "Cấp tự do hằng ngày.",
      species: ["HAMSTER"],
      lifeStage: ["ADULT", "PUPPY", "SENIOR"],
      image: IMG.hamster,
      brandSlug: "pawfood",
      cats: ["hamster", "thuc-an-hat"],
      rating: 4.5,
      reviewCount: 40,
      soldCount: 380,
      variants: [
        { name: "Túi 500g", sku: "PF-TIM-500", price: 75000, stock: 60, weightGram: 500 },
      ],
    },
    // ---- Chim ----
    {
      name: "Thức ăn hỗn hợp cho chim cảnh — PawFood Bird",
      slug: "bird-mix",
      description:
        "Hỗn hợp hạt kê, hạt cải, hướng dương cho chim cảnh (vẹt nhỏ, yến phụng, manh manh). Bổ sung vitamin.",
      ingredients: "Kê vàng, kê đỏ, hạt cải, hướng dương, canxi vỏ sò.",
      nutrition: { "Đạm thô": "12%", "Béo thô": "8%", "Xơ thô": "10%" },
      feedingGuide: "1–2 thìa cà phê/ngày/chim nhỏ.",
      species: ["BIRD"],
      lifeStage: ["ADULT", "PUPPY"],
      image: IMG.bird,
      brandSlug: "pawfood",
      cats: ["chim", "thuc-an-hat"],
      rating: 4.4,
      reviewCount: 28,
      soldCount: 210,
      variants: [
        { name: "Túi 500g", sku: "PF-BIRD-500", price: 48000, stock: 70, weightGram: 500, kcalPer100g: 350 },
      ],
    },
    // ---- Cá ----
    {
      name: "Tetra Bits — Thức ăn dạng viên cho cá cảnh",
      slug: "tetra-bits",
      description:
        "Viên thức ăn chìm chậm cho cá cảnh nhiệt đới, tăng màu sắc rực rỡ, không làm đục nước.",
      ingredients: "Bột cá, tảo spirulina, vitamin, chất tăng màu tự nhiên.",
      nutrition: { "Đạm thô": "47%", "Béo thô": "10%", "Xơ thô": "2%" },
      feedingGuide: "Cho ăn 2–3 lần/ngày lượng cá ăn hết trong 2 phút.",
      species: ["FISH"],
      lifeStage: ["ADULT"],
      image: IMG.fish,
      brandSlug: "tetra",
      cats: ["ca", "thuc-an-hat"],
      featured: true,
      rating: 4.7,
      reviewCount: 156,
      soldCount: 1900,
      variants: [
        { name: "Hộp 30g", sku: "TT-BIT-30", price: 55000, stock: 110, weightGram: 30 },
        { name: "Hộp 93g", sku: "TT-BIT-93", price: 135000, compareAtPrice: 150000, stock: 50, weightGram: 93 },
      ],
    },
    // ---- Phụ kiện ----
    {
      name: "Bát ăn đôi inox chống trượt — Cho chó mèo",
      slug: "bat-an-doi-inox",
      description:
        "Bát ăn đôi inox 304 đặt trên đế nhựa chống trượt, một ngăn đựng thức ăn, một ngăn đựng nước. Dễ vệ sinh.",
      ingredients: "Inox 304, đế nhựa ABS.",
      nutrition: {},
      feedingGuide: "Rửa sạch trước khi dùng.",
      species: ["DOG", "CAT"],
      lifeStage: ["ADULT", "PUPPY", "SENIOR"],
      image: IMG.bowl,
      brandSlug: "pawfood",
      cats: ["phu-kien"],
      rating: 4.6,
      reviewCount: 88,
      soldCount: 720,
      variants: [
        { name: "Size S", sku: "PF-BAT-S", price: 89000, stock: 60, weightGram: 300 },
        { name: "Size L", sku: "PF-BAT-L", price: 129000, compareAtPrice: 150000, stock: 40, weightGram: 500 },
      ],
    },
    {
      name: "Cát đậu nành vón cục — Khử mùi cho mèo",
      slug: "cat-dau-nanh",
      description:
        "Cát vệ sinh từ đậu nành tự nhiên, vón cục nhanh, khử mùi tốt, có thể xả bồn cầu, an toàn nếu mèo lỡ nuốt.",
      ingredients: "Bã đậu nành, tinh bột, hương khử mùi tự nhiên.",
      nutrition: {},
      feedingGuide: "Đổ lớp 5–7cm, xúc bỏ phần vón cục mỗi ngày.",
      species: ["CAT"],
      lifeStage: ["ADULT", "PUPPY", "SENIOR"],
      image: IMG.litter,
      brandSlug: "pawfood",
      cats: ["phu-kien"],
      rating: 4.5,
      reviewCount: 264,
      soldCount: 3100,
      variants: [
        { name: "Túi 2.4kg (6L)", sku: "PF-CAT-6L", price: 79000, stock: 100, weightGram: 2400 },
        { name: "Combo 3 túi", sku: "PF-CAT-3X", price: 219000, compareAtPrice: 237000, stock: 35, weightGram: 7200 },
      ],
    },
    {
      name: "Đồ chơi cần câu lông vũ — Cho mèo",
      slug: "can-cau-long-vu",
      description:
        "Cần câu lông vũ tự nhiên kích thích bản năng săn mồi, giúp mèo vận động và gắn kết với chủ.",
      ingredients: "Que gỗ, dây dù, lông vũ tự nhiên, chuông.",
      nutrition: {},
      feedingGuide: "Chơi cùng mèo 10–15 phút/ngày.",
      species: ["CAT"],
      lifeStage: ["ADULT", "PUPPY"],
      image: IMG.toy,
      brandSlug: "pawfood",
      cats: ["phu-kien"],
      rating: 4.4,
      reviewCount: 73,
      soldCount: 560,
      variants: [
        { name: "Chiếc", sku: "PF-CAU-1", price: 29000, stock: 150, weightGram: 40 },
      ],
    },
    {
      name: "Vòng cổ kèm chuông & thẻ tên — Cho chó mèo",
      slug: "vong-co-chuong",
      description:
        "Vòng cổ nylon êm ái, khóa an toàn tự bung khi mắc kẹt, kèm chuông và thẻ tên khắc theo yêu cầu.",
      ingredients: "Nylon, khóa nhựa an toàn, chuông kim loại.",
      nutrition: {},
      feedingGuide: "Điều chỉnh vừa cổ, chừa 2 ngón tay.",
      species: ["DOG", "CAT"],
      lifeStage: ["ADULT", "PUPPY", "SENIOR"],
      image: IMG.collar,
      brandSlug: "pawfood",
      cats: ["phu-kien"],
      rating: 4.3,
      reviewCount: 51,
      soldCount: 430,
      variants: [
        { name: "Size S (mèo/chó nhỏ)", sku: "PF-VONG-S", price: 39000, stock: 80, weightGram: 30 },
        { name: "Size M (chó vừa)", sku: "PF-VONG-M", price: 49000, stock: 60, weightGram: 45 },
      ],
    },
    {
      name: "Lược chải lông rụng 2 mặt — Cho chó mèo lông dài",
      slug: "luoc-chai-long",
      description:
        "Lược 2 mặt: mặt răng thưa gỡ rối, mặt răng dày lấy lông rụng. Tay cầm chống trượt, giảm rụng lông tới 90%.",
      ingredients: "Thép không gỉ, tay cầm cao su.",
      nutrition: {},
      feedingGuide: "Chải 2–3 lần/tuần theo chiều lông.",
      species: ["DOG", "CAT"],
      lifeStage: ["ADULT", "PUPPY", "SENIOR"],
      image: IMG.bowl,
      brandSlug: "pawfood",
      cats: ["phu-kien"],
      rating: 4.7,
      reviewCount: 119,
      soldCount: 1020,
      variants: [
        { name: "Chiếc", sku: "PF-LUOC-1", price: 69000, compareAtPrice: 89000, stock: 70, weightGram: 120 },
      ],
    },
  ];

  for (const p of P) {
    await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        ingredients: p.ingredients,
        nutrition: p.nutrition,
        feedingGuide: p.feedingGuide,
        species: p.species,
        lifeStage: p.lifeStage,
        minWeight: p.minWeight,
        maxWeight: p.maxWeight,
        images: [p.image],
        isFeatured: p.featured ?? false,
        brandId: brand(p.brandSlug),
        rating: p.rating,
        reviewCount: p.reviewCount,
        soldCount: p.soldCount,
        categories: { connect: p.cats.map((c) => ({ id: cat(c) })) },
        variants: { create: p.variants },
      },
    });
  }
  console.log(`✅ Đã tạo ${P.length} sản phẩm`);

  // -------------------- Mã giảm giá --------------------
  await prisma.coupon.createMany({
    data: [
      { code: "PAWFOOD10", description: "Giảm 10% tối đa 50k cho đơn từ 200k", type: "PERCENT", value: 10, maxDiscount: 50000, minOrder: 200000 },
      { code: "FREESHIP", description: "Giảm 30k phí ship cho đơn từ 150k", type: "FIXED", value: 30000, minOrder: 150000 },
      { code: "WELCOME50", description: "Giảm 50k cho khách mới, đơn từ 300k", type: "FIXED", value: 50000, minOrder: 300000, usageLimit: 1000 },
      { code: "MEOWVIP", description: "Giảm 15% danh mục mèo, tối đa 100k", type: "PERCENT", value: 15, maxDiscount: 100000, minOrder: 250000 },
    ],
  });
  console.log("✅ Đã tạo 4 mã giảm giá");

  // -------------------- Tài khoản demo --------------------
  const adminPass = await bcrypt.hash("admin123", 10);
  const customerPass = await bcrypt.hash("user123", 10);

  await prisma.user.upsert({
    where: { email: "admin@pawfood.vn" },
    update: {},
    create: {
      name: "Quản trị viên",
      email: "admin@pawfood.vn",
      passwordHash: adminPass,
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "khachhang@pawfood.vn" },
    update: {},
    create: {
      name: "Nguyễn Thú Cưng",
      email: "khachhang@pawfood.vn",
      passwordHash: customerPass,
      role: "CUSTOMER",
      phone: "0901234567",
    },
  });

  // Hồ sơ thú cưng mẫu cho khách hàng
  await prisma.pet.deleteMany({ where: { userId: customer.id } });
  await prisma.pet.create({
    data: {
      userId: customer.id,
      name: "Milu",
      species: "DOG",
      breed: "Corgi",
      ageMonths: 24,
      lifeStage: "ADULT",
      weightKg: 11,
      neutered: true,
      note: "Hơi kén ăn, thích vị bò.",
    },
  });

  // Địa chỉ mặc định
  await prisma.address.create({
    data: {
      userId: customer.id,
      fullName: "Nguyễn Thú Cưng",
      phone: "0901234567",
      province: "TP. Hồ Chí Minh",
      district: "Quận 1",
      ward: "Phường Bến Nghé",
      street: "123 Nguyễn Huệ",
      isDefault: true,
    },
  });

  // -------------------- Blog mẫu --------------------
  await prisma.blogPost.createMany({
    data: [
      {
        title: "5 dấu hiệu cho thấy mèo của bạn đang khỏe mạnh",
        slug: "5-dau-hieu-meo-khoe-manh",
        excerpt: "Làm sao biết bé mèo nhà bạn đang khỏe? Cùng điểm qua 5 dấu hiệu quan trọng.",
        content: "Mèo khỏe mạnh thường có bộ lông mượt, mắt sáng, ăn uống đều đặn...",
        tags: ["mèo", "sức khỏe"],
        cover: IMG.catFood,
      },
      {
        title: "Cách chọn thức ăn hạt phù hợp cho chó theo độ tuổi",
        slug: "chon-thuc-an-hat-cho-cho",
        excerpt: "Chó con, trưởng thành và chó già có nhu cầu dinh dưỡng khác nhau.",
        content: "Việc chọn đúng loại hạt theo giai đoạn sống rất quan trọng...",
        tags: ["chó", "dinh dưỡng"],
        cover: IMG.dogFood,
      },
    ],
  });

  console.log("✅ Đã tạo tài khoản demo, thú cưng, địa chỉ & blog");
  console.log("\n🎉 Seed hoàn tất!");
  console.log("   👤 Admin:    admin@pawfood.vn / admin123");
  console.log("   👤 Khách:    khachhang@pawfood.vn / user123");
}

main()
  .catch((e) => {
    console.error("❌ Seed lỗi:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

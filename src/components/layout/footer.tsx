import Link from "next/link";
import { Mail, Phone, MapPin, Facebook, Instagram, Youtube } from "lucide-react";
import { Logo, PawMark } from "@/components/brand/logo";
import { SPECIES, NEEDS } from "@/lib/nav";

const footerCols = [
  {
    title: "Mua sắm",
    links: NEEDS.map((n) => ({ label: n.label, href: `/san-pham?nhu-cau=${n.slug}` })),
  },
  {
    title: "Thú cưng",
    links: SPECIES.map((s) => ({ label: s.label, href: `/san-pham?loai=${s.slug}` })),
  },
  {
    title: "Hỗ trợ",
    links: [
      { label: "Cẩm nang chăm sóc", href: "/cam-nang" },
      { label: "Chính sách đổi trả", href: "/chinh-sach" },
      { label: "Giao hàng & thanh toán", href: "/giao-hang" },
      { label: "Liên hệ", href: "/lien-he" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border/60 bg-muted/30">
      <div className="container-app py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              PawFood — thức ăn & đồ dùng cho thú cưng. Yêu thương bắt đầu từ
              bữa ăn ngon lành mỗi ngày 🐾
            </p>
            <div className="mt-5 space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <Phone className="size-4 text-primary" /> 1900 1234
              </p>
              <p className="flex items-center gap-2">
                <Mail className="size-4 text-primary" /> hello@pawfood.vn
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" /> 123 Nguyễn Huệ, Q.1, TP.HCM
              </p>
            </div>
            <div className="mt-5 flex gap-2">
              {[Facebook, Instagram, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="grid size-10 place-items-center rounded-full bg-card text-muted-foreground shadow-soft transition-colors hover:text-primary"
                  aria-label="Mạng xã hội"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {footerCols.map((col) => (
            <div key={col.title}>
              <h4 className="font-display font-bold">{col.title}</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-muted-foreground transition-colors hover:text-primary"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-6 text-sm text-muted-foreground sm:flex-row">
          <p className="flex items-center gap-1.5">
            <PawMark className="size-4 text-primary" />© 2026 PawFood. Bảo lưu mọi quyền.
          </p>
          <div className="flex gap-4">
            <Link href="/dieu-khoan" className="hover:text-primary">
              Điều khoản
            </Link>
            <Link href="/bao-mat" className="hover:text-primary">
              Bảo mật
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

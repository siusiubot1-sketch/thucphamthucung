"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { upsertBlogPost, deleteBlogPost } from "@/lib/actions/admin";
import { formatDate } from "@/lib/format";

export interface BlogData {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover: string | null;
  tags: string[];
  published: boolean;
  createdAt: string;
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function BlogManager({ posts }: { posts: BlogData[] }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Blog / Cẩm nang</h1>
          <p className="text-sm text-muted-foreground">{posts.length} bài viết</p>
        </div>
        <BlogDialog />
      </div>

      <div className="space-y-3">
        {posts.map((p) => (
          <PostRow key={p.id} post={p} />
        ))}
      </div>
    </div>
  );
}

function PostRow({ post }: { post: BlogData }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  async function onDelete() {
    if (!confirm("Xoá bài viết này?")) return;
    setBusy(true);
    const res = await deleteBlogPost(post.id);
    setBusy(false);
    if (res.ok) {
      toast.success("Đã xoá bài viết");
      router.refresh();
    } else toast.error("Không xoá được");
  }

  return (
    <Card className="border-border/60">
      <CardContent className="flex items-center gap-4 p-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="line-clamp-1 font-semibold">{post.title}</p>
            <Badge variant={post.published ? "success" : "outline"} className="text-[10px]">
              {post.published ? "Đã đăng" : "Nháp"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            /{post.slug} • {formatDate(post.createdAt)}
          </p>
        </div>
        <BlogDialog
          post={post}
          trigger={
            <Button variant="ghost" size="icon-sm">
              <Pencil className="size-4" />
            </Button>
          }
        />
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onDelete}
          disabled={busy}
          className="text-muted-foreground hover:text-destructive"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
        </Button>
      </CardContent>
    </Card>
  );
}

function BlogDialog({
  post,
  trigger,
}: {
  post?: BlogData;
  trigger?: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    excerpt: post?.excerpt ?? "",
    content: post?.content ?? "",
    cover: post?.cover ?? "",
    tags: post?.tags.join(", ") ?? "",
    published: post?.published ?? true,
  });

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function save() {
    setSaving(true);
    const res = await upsertBlogPost({
      id: post?.id,
      title: form.title,
      slug: form.slug || slugify(form.title),
      excerpt: form.excerpt,
      content: form.content,
      cover: form.cover || null,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      published: form.published,
    });
    setSaving(false);
    if (res.ok) {
      toast.success(post ? "Đã cập nhật bài viết" : "Đã đăng bài viết 📝");
      setOpen(false);
      router.refresh();
    } else toast.error(res.error || "Không lưu được");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus className="size-4" /> Viết bài
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{post ? "Sửa bài viết" : "Viết bài mới"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Tiêu đề *</Label>
            <Input
              value={form.title}
              onChange={(e) => {
                set("title", e.target.value);
                if (!post) set("slug", slugify(e.target.value));
              }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <Input value={form.slug} onChange={(e) => set("slug", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Tags (phẩy)</Label>
              <Input value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="chó, dinh dưỡng" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Ảnh bìa (URL)</Label>
            <Input value={form.cover} onChange={(e) => set("cover", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Tóm tắt</Label>
            <Textarea value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Nội dung *</Label>
            <Textarea
              value={form.content}
              onChange={(e) => set("content", e.target.value)}
              className="min-h-[160px]"
            />
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-muted/40 px-4 py-2.5">
            <Label>Đăng ngay</Label>
            <Switch checked={form.published} onCheckedChange={(v) => set("published", v)} />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={save} disabled={saving}>
            {saving && <Loader2 className="size-4 animate-spin" />}
            Lưu bài viết
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

import type { Metadata } from "next";
import PostForm from "@/components/admin/post-form";

export const metadata: Metadata = {
  title: "Sunting tulisan",
  robots: { index: false, follow: false },
};

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PostForm postId={id} />;
}

import type { Metadata } from "next";
import PostForm from "@/components/admin/post-form";

export const metadata: Metadata = {
  title: "Tulisan baru",
  robots: { index: false, follow: false },
};

export default function NewPostPage() {
  return <PostForm />;
}

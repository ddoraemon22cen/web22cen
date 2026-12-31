"use client";

import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";

type Props = {
  value: string;
  onChange: (html: string) => void;
  onPickImage: () => void;
};

const btn = "rounded-md px-2 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40";
const activeBtn = "bg-brand-50 text-brand-700";

export function RichEditor({ value, onChange, onPickImage }: Props) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder: "Mulai menulis di sini…" }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "tiptap article-body",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  // Sync external value (e.g. loaded post) without clobbering cursor.
  useEffect(() => {
    if (editor && value && editor.getHTML() !== value && !editor.isFocused) {
      editor.commands.setContent(value, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, editor]);

  if (!editor) {
    return <div className="min-h-[420px] rounded-xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-400">Memuat editor…</div>;
  }

  const activeEditor = editor;

  function setLink() {
    const previous = activeEditor.getAttributes("link").href as string | undefined;
    const url = window.prompt("URL tautan (kosongkan untuk menghapus):", previous ?? "https://");
    if (url === null) return;
    if (url === "") {
      activeEditor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    activeEditor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  return (
    <div className="rounded-xl border border-slate-300 bg-white shadow-sm focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-200">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 p-2">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`${btn} ${editor.isActive("bold") ? activeBtn : ""}`}
          aria-label="Tebal"
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`${btn} ${editor.isActive("italic") ? activeBtn : ""}`}
          aria-label="Miring"
        >
          <em>I</em>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={`${btn} ${editor.isActive("strike") ? activeBtn : ""}`}
          aria-label="Coret"
        >
          <s>S</s>
        </button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`${btn} ${editor.isActive("heading", { level: 2 }) ? activeBtn : ""}`}
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={`${btn} ${editor.isActive("heading", { level: 3 }) ? activeBtn : ""}`}
        >
          H3
        </button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`${btn} ${editor.isActive("bulletList") ? activeBtn : ""}`}
          aria-label="Daftar butir"
        >
          • Daftar
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`${btn} ${editor.isActive("orderedList") ? activeBtn : ""}`}
          aria-label="Daftar bernomor"
        >
          1. Daftar
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`${btn} ${editor.isActive("blockquote") ? activeBtn : ""}`}
          aria-label="Kutipan"
        >
          ❝ Kutip
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={`${btn} ${editor.isActive("codeBlock") ? activeBtn : ""}`}
          aria-label="Blok kode"
        >
          {"</>"}
        </button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <button type="button" onClick={setLink} className={`${btn} ${editor.isActive("link") ? activeBtn : ""}`}>
          Tautan
        </button>
        <button type="button" onClick={onPickImage} className={btn}>
          Gambar
        </button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className={btn}
          aria-label="Urungkan"
        >
          ↶
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className={btn}
          aria-label="Ulangi"
        >
          ↷
        </button>
      </div>

      <div className="px-4 py-3">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

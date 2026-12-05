"use client";

import Image from "@tiptap/extension-image";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { AnimatePresence, motion } from "motion/react";
import {
  Bold,
  Heading2,
  Heading3,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  Unlink,
  Upload,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { inputClasses } from "@/components/ui/fields";
import { IMAGE_ACCEPT, uploadImage, type StorageMode } from "@/lib/upload-client";
import { cn } from "@/lib/utils";
import { Highlight } from "./highlight-mark";

function ToolButton({
  active,
  disabled,
  label,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "relative grid size-9 shrink-0 place-items-center rounded-xl transition-colors duration-200 disabled:opacity-30",
        active ? "text-accent-ink" : "text-ink-soft hover:bg-surface hover:text-ink",
      )}
    >
      {active && (
        <motion.span
          layoutId={`tool-${label}`}
          className="absolute inset-0 -z-10 rounded-xl bg-accent"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 600, damping: 30 }}
        />
      )}
      {children}
    </button>
  );
}

const Divider = () => <span className="mx-1 h-5 w-px shrink-0 bg-line-strong" />;

function Popover({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="absolute top-full left-1/2 z-40 mt-2 w-[min(22rem,90vw)] -translate-x-1/2 rounded-2xl border border-line-strong bg-elevated p-3 shadow-2xl"
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Toolbar({
  editor,
  onPickImage,
  uploading,
}: {
  editor: Editor;
  onPickImage: () => void;
  uploading: boolean;
}) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      paragraph: e.isActive("paragraph"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      highlight: e.isActive("highlight"),
      quote: e.isActive("blockquote"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      link: e.isActive("link"),
      href: (e.getAttributes("link").href as string | undefined) ?? "",
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState("");
  const [imageOpen, setImageOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const chain = () => editor.chain().focus();

  function applyLink() {
    const href = linkValue.trim();
    if (!href) {
      chain().extendMarkRange("link").unsetLink().run();
    } else {
      const url = /^(https?:|mailto:|\/)/i.test(href) ? href : `https://${href}`;
      chain().extendMarkRange("link").setLink({ href: url }).run();
    }
    setLinkOpen(false);
  }

  function insertImageUrl() {
    const src = imageUrl.trim();
    if (!/^https?:\/\//i.test(src)) {
      toast.error("Paste a full image URL starting with https://");
      return;
    }
    chain().setImage({ src, alt: "" }).run();
    setImageUrl("");
    setImageOpen(false);
  }

  return (
    <div className="sticky top-16 z-20 -mx-2 mb-8 flex items-center gap-0.5 overflow-x-auto rounded-2xl border border-line bg-elevated/85 p-1.5 shadow-soft backdrop-blur-xl [scrollbar-width:none]">
      <ToolButton label="Paragraph" active={state.paragraph && !state.quote && !state.bullet && !state.ordered} onClick={() => chain().setParagraph().run()}>
        <Pilcrow className="size-4" />
      </ToolButton>
      <ToolButton label="Heading" active={state.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
        <Heading2 className="size-4" />
      </ToolButton>
      <ToolButton label="Subheading" active={state.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
        <Heading3 className="size-4" />
      </ToolButton>
      <Divider />
      <ToolButton label="Bold" active={state.bold} onClick={() => chain().toggleBold().run()}>
        <Bold className="size-4" />
      </ToolButton>
      <ToolButton label="Italic" active={state.italic} onClick={() => chain().toggleItalic().run()}>
        <Italic className="size-4" />
      </ToolButton>
      <ToolButton label="Underline" active={state.underline} onClick={() => chain().toggleUnderline().run()}>
        <Underline className="size-4" />
      </ToolButton>
      <ToolButton label="Strikethrough" active={state.strike} onClick={() => chain().toggleStrike().run()}>
        <Strikethrough className="size-4" />
      </ToolButton>
      <ToolButton label="Highlight" active={state.highlight} onClick={() => chain().toggleMark("highlight").run()}>
        <Highlighter className="size-4" />
      </ToolButton>
      <Divider />
      <ToolButton label="Quote" active={state.quote} onClick={() => chain().toggleBlockquote().run()}>
        <Quote className="size-4" />
      </ToolButton>
      <ToolButton label="Bulleted list" active={state.bullet} onClick={() => chain().toggleBulletList().run()}>
        <List className="size-4" />
      </ToolButton>
      <ToolButton label="Numbered list" active={state.ordered} onClick={() => chain().toggleOrderedList().run()}>
        <ListOrdered className="size-4" />
      </ToolButton>
      <ToolButton label="Scene break" onClick={() => chain().setHorizontalRule().run()}>
        <Minus className="size-4" />
      </ToolButton>
      <Divider />
      <div className="relative">
        <ToolButton
          label="Link"
          active={state.link}
          onClick={() => {
            setLinkValue(state.href);
            setLinkOpen(true);
          }}
        >
          <Link2 className="size-4" />
        </ToolButton>
      </div>
      <div className="relative">
        <ToolButton label="Insert image" onClick={() => setImageOpen(true)} disabled={uploading}>
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
        </ToolButton>
      </div>
      <div className="ml-auto flex items-center gap-0.5 pl-2">
        <ToolButton label="Undo" disabled={!state.canUndo} onClick={() => chain().undo().run()}>
          <Undo2 className="size-4" />
        </ToolButton>
        <ToolButton label="Redo" disabled={!state.canRedo} onClick={() => chain().redo().run()}>
          <Redo2 className="size-4" />
        </ToolButton>
      </div>

      {/* Popovers live outside the scroll container's clipping via fixed overlay */}
      <div className="pointer-events-none fixed inset-x-0 top-[8.5rem] z-40 flex justify-center">
        <div className="pointer-events-auto relative w-0">
          <Popover open={linkOpen} onClose={() => setLinkOpen(false)}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                applyLink();
              }}
              className="space-y-2"
            >
              <p className="text-xs font-medium text-ink-soft">Link to</p>
              <input
                autoFocus
                value={linkValue}
                onChange={(e) => setLinkValue(e.target.value)}
                placeholder="https://…"
                className={inputClasses}
              />
              <div className="flex justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    chain().extendMarkRange("link").unsetLink().run();
                    setLinkOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-muted hover:text-danger"
                >
                  <Unlink className="size-3.5" /> Remove
                </button>
                <button type="submit" className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-ink">
                  Apply
                </button>
              </div>
            </form>
          </Popover>
          <Popover open={imageOpen} onClose={() => setImageOpen(false)}>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setImageOpen(false);
                  onPickImage();
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-dashed border-line-strong px-4 py-4 text-left text-sm text-ink transition-colors hover:border-accent hover:bg-accent-soft"
              >
                <Upload className="size-5 text-accent" />
                <span>
                  <span className="block font-medium">Upload an image</span>
                  <span className="text-xs text-muted">Or drag & drop / paste straight into the story</span>
                </span>
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  insertImageUrl();
                }}
                className="flex gap-2"
              >
                <input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="…or paste an image URL"
                  className={inputClasses}
                />
                <button type="submit" className="rounded-xl bg-accent px-3 text-xs font-semibold text-accent-ink">
                  Add
                </button>
              </form>
            </div>
          </Popover>
        </div>
      </div>
    </div>
  );
}

export function RichEditor({
  initialContent,
  storageMode,
  onChange,
}: {
  initialContent: string;
  storageMode: StorageMode;
  /** `initial` is true for the first, normalised render of the starting content. */
  onChange: (html: string, words: number, initial: boolean) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const uploadRef = useRef<(files: File[], pos?: number) => void>(() => {});

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
        codeBlock: false,
      }),
      Highlight,
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({
        placeholder: ({ node }) =>
          node.type.name === "heading" ? "A heading…" : "Tell the story… (paste or drop images anywhere)",
      }),
      CharacterCount,
    ],
    content: initialContent,
    editorProps: {
      attributes: { class: "story-prose tiptap", spellcheck: "true" },
      handlePaste: (_view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter((f) => f.type.startsWith("image/"));
        if (!files.length) return false;
        event.preventDefault();
        uploadRef.current(files);
        return true;
      },
      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []).filter((f) => f.type.startsWith("image/"));
        if (!files.length) return false;
        event.preventDefault();
        const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        uploadRef.current(files, pos);
        return true;
      },
    },
    onUpdate: ({ editor: e }) => {
      onChangeRef.current(e.getHTML(), e.storage.characterCount.words(), false);
    },
    onCreate: ({ editor: e }) => {
      onChangeRef.current(e.getHTML(), e.storage.characterCount.words(), true);
    },
  });

  useEffect(() => {
    uploadRef.current = async (files: File[], pos?: number) => {
      if (!editor) return;
      setUploading(true);
      try {
        for (const file of files) {
          const url = await toast
            .promise(uploadImage(file, storageMode), {
              loading: `Uploading ${file.name}…`,
              success: "Image added to the story",
              error: (e: Error) => e.message,
            })
            .unwrap();
          const chain = editor.chain().focus();
          if (typeof pos === "number") chain.insertContentAt(pos, { type: "image", attrs: { src: url, alt: "" } }).run();
          else chain.setImage({ src: url, alt: "" }).run();
        }
      } catch {
        // toast already shown
      } finally {
        setUploading(false);
      }
    };
  }, [editor, storageMode]);

  if (!editor) {
    return (
      <div>
        <div className="skeleton mb-8 h-12 w-full rounded-2xl" />
        <div className="space-y-4">
          <div className="skeleton h-5 w-full" />
          <div className="skeleton h-5 w-11/12" />
          <div className="skeleton h-5 w-4/5" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Toolbar editor={editor} uploading={uploading} onPickImage={() => fileRef.current?.click()} />
      <input
        ref={fileRef}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) uploadRef.current(files);
        }}
      />
      <EditorContent editor={editor} />
    </div>
  );
}

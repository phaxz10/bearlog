"use client";

import dynamic from "next/dynamic";
import type { ClipboardEventHandler, DragEventHandler } from "react";
import "@uiw/react-md-editor/markdown-editor.css";
import { useTheme } from "@/lib/theme/use-theme";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
});

type MarkdownEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: number;
  onImageUpload?: (file: File) => Promise<string>;
  onImageUploadStateChange?: (isUploading: boolean) => void;
  onImageUploadError?: (message: string) => void;
};

export function MarkdownEditor({
  value,
  onChange,
  placeholder,
  height = 320,
  onImageUpload,
  onImageUploadStateChange,
  onImageUploadError,
}: MarkdownEditorProps) {
  const { theme } = useTheme();

  const insertImageMarkdown = async (
    textarea: HTMLTextAreaElement,
    file: File,
  ) => {
    if (!onImageUpload) {
      return;
    }

    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? start;
    const placeholderMarkdown = `\\![Uploading ${file.name || "image"}...]()`;
    const initialValue = textarea.value;
    const withPlaceholder =
      initialValue.slice(0, start) +
      placeholderMarkdown +
      initialValue.slice(end);

    onChange(withPlaceholder);

    window.setTimeout(() => {
      textarea.focus();
      const cursor = start + placeholderMarkdown.length;
      textarea.setSelectionRange(cursor, cursor);
    }, 0);

    onImageUploadStateChange?.(true);

    try {
      const imageUrl = await onImageUpload(file);
      const markdownImage = `![${file.name || "image"}](${imageUrl})`;
      const latestValue = textarea.value;
      onChange(latestValue.replace(placeholderMarkdown, markdownImage));
    } catch (error) {
      const fallback = "Image upload failed. Try another image.";
      const latestValue = textarea.value;
      onChange(latestValue.replace(placeholderMarkdown, ""));

      if (error instanceof Error && error.message.trim()) {
        onImageUploadError?.(error.message);
      } else {
        onImageUploadError?.(fallback);
      }
    } finally {
      onImageUploadStateChange?.(false);
    }
  };

  const handlePaste: ClipboardEventHandler<HTMLTextAreaElement> = async (
    event,
  ) => {
    if (!onImageUpload) {
      return;
    }

    const imageItem = Array.from(event.clipboardData.items).find((item) =>
      item.type.startsWith("image/"),
    );

    const file = imageItem?.getAsFile();
    if (!file) {
      return;
    }

    event.preventDefault();
    await insertImageMarkdown(event.currentTarget, file);
  };

  const handleDrop: DragEventHandler<HTMLTextAreaElement> = async (event) => {
    if (!onImageUpload) {
      return;
    }

    const file = Array.from(event.dataTransfer.files).find((candidate) =>
      candidate.type.startsWith("image/"),
    );

    if (!file) {
      return;
    }

    event.preventDefault();
    await insertImageMarkdown(event.currentTarget, file);
  };

  const handleDragOver: DragEventHandler<HTMLTextAreaElement> = (event) => {
    if (!onImageUpload) {
      return;
    }

    event.preventDefault();
  };

  return (
    <div className="markdown-editor-shell" data-color-mode={theme}>
      <MDEditor
        value={value}
        onChange={(nextValue) => onChange(nextValue ?? "")}
        preview="live"
        visibleDragbar={false}
        height={height}
        textareaProps={{
          placeholder,
          onPaste: handlePaste,
          onDrop: handleDrop,
          onDragOver: handleDragOver,
        }}
      />
    </div>
  );
}

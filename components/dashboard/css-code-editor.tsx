"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { useTheme } from "@/lib/theme/use-theme";
import { cn } from "@/lib/utils";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
});

type CssCodeEditorProps = {
  value: string;
  onChange: (value: string) => void;
  onSaveShortcut?: () => void;
  placeholder?: string;
  minHeight?: number;
  className?: string;
};

export function CssCodeEditor({
  value,
  onChange,
  onSaveShortcut,
  placeholder,
  minHeight = 220,
  className,
}: CssCodeEditorProps) {
  const { theme } = useTheme();
  const isEmpty = value.trim().length === 0;
  const saveShortcutRef = useRef(onSaveShortcut);

  useEffect(() => {
    saveShortcutRef.current = onSaveShortcut;
  }, [onSaveShortcut]);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-border bg-background",
        className,
      )}
    >
      <MonacoEditor
        height={minHeight}
        defaultLanguage="css"
        value={value}
        onChange={(nextValue) => onChange(nextValue ?? "")}
        theme={theme === "dark" ? "vs-dark" : "vs"}
        onMount={(editor, monaco) => {
          editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () =>
            saveShortcutRef.current?.(),
          );
        }}
        options={{
          minimap: { enabled: false },
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          wordWrap: "on",
          tabSize: 2,
          insertSpaces: true,
          automaticLayout: true,
          fontFamily: "var(--font-jetbrains-mono)",
          fontSize: 12,
          padding: { top: 12, bottom: 12 },
        }}
      />

      {isEmpty && placeholder ? (
        <pre className="pointer-events-none absolute top-3 left-14 right-4 font-mono text-[12px] leading-relaxed text-muted-foreground/75 whitespace-pre-wrap">
          {placeholder}
        </pre>
      ) : null}
    </div>
  );
}

"use client";

import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

type PublicPostMarkdownProps = {
  children: string;
  className?: string;
};

export function PublicPostMarkdown({
  children,
  className,
}: PublicPostMarkdownProps) {
  return (
    <div
      className={cn(
        "prose prose-sm max-w-none sm:prose-base prose-headings:font-serif prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground prose-a:text-cat-feature prose-a:underline prose-a:underline-offset-2 hover:prose-a:text-cat-feature prose-code:rounded prose-code:bg-surface-alt prose-code:px-1 prose-code:py-0.5 prose-code:font-mono prose-code:text-foreground prose-code:before:content-none prose-code:after:content-none prose-pre:overflow-x-auto prose-pre:rounded-xl prose-pre:border prose-pre:border-border prose-pre:bg-surface-alt prose-pre:p-4 prose-pre:font-mono prose-blockquote:border-border-strong prose-blockquote:text-muted-foreground prose-hr:border-border",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize, rehypeHighlight]}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

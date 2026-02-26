"use client";

import "sonner/dist/styles.css";
import { Toaster } from "sonner";

export function SonnerProvider() {
  return <Toaster closeButton richColors position="top-right" theme="system" />;
}

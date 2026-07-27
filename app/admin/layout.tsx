import type { ReactNode } from "react";
import { ConfirmDialogProvider } from "@/components/ui/confirm-dialog";
import { Toaster } from "@/components/ui/sonner";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ConfirmDialogProvider>
      {children}
      <Toaster />
    </ConfirmDialogProvider>
  );
}

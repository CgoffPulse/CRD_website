"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ConfirmOptions {
  cancelLabel?: string;
  confirmLabel?: string;
  /** Body copy. Newlines are preserved. */
  description: string;
  destructive?: boolean;
  title?: string;
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmDialogContext = createContext<ConfirmFn | null>(null);

export function ConfirmDialogProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((answer: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>(
    (nextOptions) =>
      new Promise<boolean>((resolve) => {
        resolverRef.current = resolve;
        setOptions(nextOptions);
      }),
    []
  );

  const settle = useCallback((answer: boolean) => {
    setOptions(null);
    const resolve = resolverRef.current;
    resolverRef.current = null;
    resolve?.(answer);
  }, []);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        settle(false);
      }
    },
    [settle]
  );

  return (
    <ConfirmDialogContext.Provider value={confirm}>
      {children}
      <Dialog onOpenChange={handleOpenChange} open={options !== null}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{options?.title ?? "Please confirm"}</DialogTitle>
            <DialogDescription className="whitespace-pre-line">
              {options?.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              onClick={() => settle(false)}
              type="button"
              variant="outline"
            >
              {options?.cancelLabel ?? "Cancel"}
            </Button>
            <Button
              onClick={() => settle(true)}
              type="button"
              variant={options?.destructive ? "destructive" : "default"}
            >
              {options?.confirmLabel ?? "OK"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ConfirmDialogContext.Provider>
  );
}

/**
 * Promise-based replacement for `window.confirm`.
 *
 * ```ts
 * const confirm = useConfirm();
 * if (!(await confirm({ description: "Delete this?" }))) return;
 * ```
 */
export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmDialogContext);
  if (!confirm) {
    throw new Error("useConfirm must be used inside a <ConfirmDialogProvider>");
  }
  return confirm;
}

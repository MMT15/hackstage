"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Cookie, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const KEY = "tr-cookie-notice-v1";

/**
 * Notificare informativă. Nu folosim cookie-uri de analiză sau marketing, deci nu cerem consimțământ:
 * doar informăm și reținem în localStorage că mesajul a fost închis (stocare strict necesară).
 */
export function CookieNotice() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Citim localStorage abia după montare: pe server nu există.
    if (!localStorage.getItem(KEY)) {
      const t = setTimeout(() => setOpen(true), 1200);
      return () => clearTimeout(t);
    }
  }, []);

  function close() {
    localStorage.setItem(KEY, new Date().toISOString());
    setOpen(false);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label="Informare cookie-uri"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed inset-x-4 bottom-4 z-50 sm:left-auto sm:right-6 sm:bottom-6 sm:w-96"
        >
          <div className="flex flex-col gap-3 rounded-xl border bg-popover/95 p-4 shadow-2xl backdrop-blur">
            <div className="flex items-start gap-3">
              <Cookie className="mt-0.5 size-5 shrink-0 text-gold" />
              <div className="flex flex-col gap-1 text-sm">
                <p className="font-medium">Fără cookie-uri de tracking</p>
                <p className="text-muted-foreground">
                  Nu folosim cookie-uri de analiză sau publicitate. Reținem în browser doar faptul că ai închis
                  acest mesaj.
                </p>
              </div>
              <button
                onClick={close}
                aria-label="Închide"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <Link href="/cookie-uri" className="text-xs text-muted-foreground underline-offset-4 hover:underline">
                Politica de cookie-uri
              </Link>
              <Button size="sm" onClick={close}>
                Am înțeles
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

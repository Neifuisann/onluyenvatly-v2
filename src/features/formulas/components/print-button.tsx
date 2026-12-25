"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formulasCopy as t } from "../messages";

export function PrintButton() {
  return (
    <Button variant="secondary" onClick={() => window.print()}>
      <Printer aria-hidden />
      {t.print}
    </Button>
  );
}

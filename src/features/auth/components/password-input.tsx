"use client";

import { useId, useState } from "react";
import { Checkbox } from "@/components/ui/choice";
import { Input } from "@/components/ui/input";
import { fieldCopy } from "@/lib/field-copy";

/** Password input with a "show password" checkbox (helps on phones). */
export function PasswordInput(
  props: Omit<React.ComponentProps<typeof Input>, "type">,
) {
  const [visible, setVisible] = useState(false);
  const toggleId = useId();
  return (
    <>
      <Input {...props} type={visible ? "text" : "password"} />
      <label
        htmlFor={toggleId}
        className="flex min-h-11 w-fit cursor-pointer items-center gap-2 text-muted-foreground text-sm"
      >
        <Checkbox
          id={toggleId}
          checked={visible}
          onChange={(e) => setVisible(e.target.checked)}
        />
        {fieldCopy.showPassword}
      </label>
    </>
  );
}

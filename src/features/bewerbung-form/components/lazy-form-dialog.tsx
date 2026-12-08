"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { FormDialogProps } from "./form-dialog";

const load = () => import("./form-dialog").then((mod) => mod.FormDialog);

/** Starts loading the form code early, e.g. when the pointer or focus reaches "Neu". */
export function preloadForm(): void {
  void load();
}

const FormDialog = dynamic(load, { ssr: false });

/** The form ships in its own chunk, fetched the first time a form opens (or on preload). */
export function LazyFormDialog(props: FormDialogProps) {
  const [needed, setNeeded] = useState(false);
  if (props.route !== null && !needed) setNeeded(true);
  return needed ? <FormDialog {...props} /> : null;
}

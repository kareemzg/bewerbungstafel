import type { MDXComponents } from "mdx/types";
import { HILFE_MDX } from "@/features/hilfe";

/** Required by @next/mdx: the elements every MDX file renders with (only the help pages use MDX). */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...HILFE_MDX, ...components };
}

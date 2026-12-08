import Link from "next/link";
import type { MDXComponents } from "mdx/types";
import { Info } from "lucide-react";
import { TippBox } from "@/shared/feedback/tipp-box";
import { messages } from "@/shared/i18n";

const LINK = "font-medium text-primary underline underline-offset-4 hover:decoration-2";

/** Links inside the app use client navigation; others open in a new tab and say so. */
function MdxLink({ href = "", children }: React.ComponentProps<"a">) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={LINK}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
      {children} <span className="sr-only">{messages.common.newTab}</span>
    </a>
  );
}

/** A key to press, e.g. <Taste>N</Taste>. */
function Taste({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-b-2 bg-muted px-1.5 py-0.5 font-sans text-sm font-medium">{children}</kbd>
  );
}

/** A boxed aside for something easy to miss. */
function Hinweis({ children }: { children: React.ReactNode }) {
  return (
    <TippBox icon={Info} className="my-5 gap-3 px-4 py-3">
      {children}
    </TippBox>
  );
}

/** How the help pages' Markdown looks (no typography plugin): headings, paragraphs, lists, links. */
export const HILFE_MDX: MDXComponents = {
  h2: (props) => <h2 className="mt-10 mb-1 font-heading text-2xl font-semibold" {...props} />,
  h3: (props) => <h3 className="mt-6 mb-1 font-heading text-lg font-semibold" {...props} />,
  p: (props) => <p className="my-3 leading-relaxed" {...props} />,
  ul: (props) => <ul className="my-3 flex list-disc flex-col gap-1.5 pl-6 marker:text-muted-foreground" {...props} />,
  ol: (props) => <ol className="my-3 flex list-decimal flex-col gap-1.5 pl-6 marker:text-muted-foreground" {...props} />,
  li: (props) => <li className="pl-1 leading-relaxed" {...props} />,
  strong: (props) => <strong className="font-semibold" {...props} />,
  a: MdxLink,
  Taste,
  Hinweis,
};

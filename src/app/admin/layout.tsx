import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Writers’ Desk", template: "%s · Writers’ Desk" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return children;
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account | Glory Shopping BD",
  description: "Sign in or create an account at Glory Shopping BD.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}

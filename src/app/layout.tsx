import type { Metadata } from "next";
import { Goudy_Bookletter_1911, Jost } from "next/font/google";
import "./globals.css";

const goudy = Goudy_Bookletter_1911({
  variable: "--font-goudy",
  weight: "400",
  subsets: ["latin"],
});

const jost = Jost({
  variable: "--font-jost",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "VIVALDOO · Classical concerts in New York this week",
    template: "%s · VIVALDOO",
  },
  description:
    "Every public classical concert in New York, with five weekly picks chosen by musicians.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${goudy.variable} ${jost.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}

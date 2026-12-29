import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from '@/component/Header'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: 'SkillKwiz | How much do you know?',
    template: '%s | SkillKwiz',
  },
  description:
    'SkillKwiz by Delos Infosystems Private Limited — secure, accurate, and proctored skill assessments for hiring and workforce growth.',
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-hidden print:block print:min-h-0 print:h-auto print:p-0 print:m-0 print:bg-white">
        <Header />
        <div className="pt-24 flex-1 flex flex-col w-full overflow-x-hidden print:block print:min-h-0 print:h-auto print:p-0 print:m-0 print:bg-white">
          {children}
        </div>
      </body>
    </html>
  );
}

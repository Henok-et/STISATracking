import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft } from 'lucide-react';

import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { AuLogo } from '@/components/au-logo';
import { ProSignInPortal } from '@/components/ui/pro-sign-in-animation';
import { LoginForm } from './login-form';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Secure sign in for STISA 2034 national focal points and AU administrators.',
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  const t = await getTranslations('auth');
  const tBrand = await getTranslations('brand');

  return (
    <ProSignInPortal gradientTheme="au">
      {/* Top Header */}
      <header className="top">
        <Link href="/" className="flex items-center gap-3 group">
          <AuLogo
            size="md"
            className="size-10 rounded-xl ring-1 ring-white/25 transition-transform group-hover:scale-105"
          />
          <span className="leading-tight text-left">
            <span className="font-heading block text-sm font-semibold text-foreground">
              {tBrand('name')}
            </span>
            <span className="block text-[0.7rem] text-primary dark:text-emerald-300/80">
              {tBrand('tagline')}
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <LanguageSwitcher className="hidden sm:inline-flex bg-white/75 dark:bg-white/[0.05] border-black/10 dark:border-white/10 text-foreground dark:text-white" />
          <div className="rounded-xl bg-white/75 dark:bg-white/[0.05] p-1 backdrop-blur-md border border-black/10 dark:border-white/10">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Celestial Sign-In Form Container */}
      <main className="col">
        {/* AU Crest Logo Emblem */}
        <div className="mark rise">
          <AuLogo
            size="lg"
            decorative={false}
            className="shadow-[0_0_24px_rgba(0,155,77,0.2)] dark:shadow-[0_0_24px_rgba(0,155,77,0.35)] border border-emerald-500/25 dark:border-emerald-400/30"
          />
        </div>

        <h1 className="rise text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
          {t('signInTitle')}
        </h1>
        <p className="sub rise max-w-sm text-xs leading-relaxed text-muted-foreground">
          {t('signInSubtitle')}
        </p>

        {/* Floating Frosted Glass Institutional Card */}
        <div className="w-full rounded-2xl border border-black/8 dark:border-emerald-300/20 bg-white/75 dark:bg-[#0b2e1e]/60 p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.08),inset_0_1px_1.5px_rgba(255,255,255,0.9)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_1.5px_rgba(255,255,255,0.22)] backdrop-blur-xl">
          <LoginForm callbackUrl={callbackUrl} />
        </div>

        <div className="rise mt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground hover:underline underline-offset-4"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            {t('returnPublic')}
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="foot">
        <span>Science, Technology & Innovation Strategy for Africa (STISA-2034)</span>
        <nav>
          <Link href="/methodology" className="hover:text-foreground transition-colors">
            Methodology
          </Link>
          <Link href="/sectors" className="hover:text-foreground transition-colors">
            Sectors
          </Link>
          <Link href="/countries" className="hover:text-foreground transition-colors">
            Member States
          </Link>
        </nav>
      </footer>
    </ProSignInPortal>
  );
}

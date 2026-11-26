'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { useTranslations } from 'next-intl';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';

import { login } from '@/lib/actions/account';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Slide from '@/components/ui/slide';
import { FormCenteredSpinner } from '@/components/ui/centered-spinner';

const KNOWN_ERRORS = [
  'InvalidCredentials',
  'AccountDisabled',
  'NoCountryAssigned',
  'TooManyAttempts',
];

function SubmitButton({ isHovering }: { isHovering?: boolean }) {
  const t = useTranslations('auth');
  const { pending } = useFormStatus();

  return (
    <button
      className="primary rise group relative mt-2 w-full cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      type="submit"
      disabled={pending}
    >
      {pending ? (
        <Slide size={16} />
      ) : (
        <>
          <span>{t('signInTitle')}</span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </>
      )}
    </button>
  );
}

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const t = useTranslations('auth');
  const [state, formAction] = useActionState(login, null);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="w-full space-y-3.5" noValidate>
      <FormCenteredSpinner />
      {state && !state.ok ? (
        <Alert variant="destructive" role="alert" className="rise bg-destructive/10 dark:bg-destructive/15 border-destructive/30 text-destructive dark:text-white">
          <AlertCircle className="size-4 text-destructive dark:text-red-400" />
          <AlertDescription className="text-xs">
            {state.code && KNOWN_ERRORS.includes(state.code)
              ? t(`errors.${state.code}` as 'errors.InvalidCredentials')
              : state.error}
          </AlertDescription>
        </Alert>
      ) : null}

      <input type="hidden" name="callbackUrl" value={callbackUrl ?? ''} />

      {/* Email Input Field */}
      <div className="text-left space-y-1.5 rise">
        <label htmlFor="email" className="block text-xs font-medium text-foreground/80 dark:text-slate-300">
          {t('email')}
        </label>
        <div className="field">
          <Mail className="ic" />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            autoFocus
            placeholder="focal.point@ministry.gov"
            className="w-full bg-transparent text-foreground dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none text-sm"
          />
        </div>
      </div>

      {/* Password Input Field with Toggle */}
      <div className="text-left space-y-1.5 rise">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="block text-xs font-medium text-foreground/80 dark:text-slate-300">
            {t('password')}
          </label>
          <span className="text-[11px] text-muted-foreground dark:text-slate-400 italic">
            Focal Point Credentials
          </span>
        </div>
        <div className="field">
          <Lock className="ic" />
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            placeholder="••••••••••••"
            className="w-full bg-transparent text-foreground dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none text-sm"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="eye text-muted-foreground hover:text-foreground dark:text-slate-400 dark:hover:text-white transition-colors focus:outline-none"
            title={showPassword ? 'Hide password' : 'Show password'}
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      <SubmitButton />

      {/* Institutional Security Notice */}
      <div className="rise mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-600/15 dark:border-white/10 bg-emerald-50/70 dark:bg-white/[0.03] p-3 text-left text-xs leading-relaxed text-emerald-950/85 dark:text-emerald-100/90 backdrop-blur-md">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
        <span>{t('securityNote')}</span>
      </div>
    </form>
  );
}

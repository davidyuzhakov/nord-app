import { ForgotPasswordForm } from '@/components/ForgotPasswordForm';
import { LoginForm } from '@/components/LoginForm';
import { Logo } from '@/components/Logo';
import { RegisterForm } from '@/components/RegisterForm';
import { ResetPasswordForm } from '@/components/ResetPasswordForm';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateMode } from '@/store/reducers/settingsSlice';
import { MoonStarIcon, SunIcon } from 'lucide-react';
import { Navigate, NavLink, useLocation } from 'react-router-dom';

type AuthVariant = 'login' | 'register' | 'forgot-password' | 'reset-password';

export default function AuthPage({ variant }: { variant: AuthVariant }) {
  const mode = useAppSelector((state) => state.settings.mode);
  const { current, loading } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/';

  if (current) return <Navigate to={redirectTo} replace />;

  const isAuthTabsVisible = variant === 'login' || variant === 'register';

  return (
    <main className="relative isolate min-h-dvh">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-slate-950">
        <img
          src="/bg-auth.jpg"
          alt=""
          draggable={false}
          className="size-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-linear-to-b from-slate-950/45 via-slate-950/55 to-slate-950/85" />
      </div>

      <div className="mx-auto flex min-h-dvh w-full max-w-[500px] flex-col gap-6 px-3 py-5 sm:py-6">
        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-full border-white/20 bg-slate-950/30 text-xs text-white backdrop-blur-md hover:bg-white/15 hover:text-white dark:border-white/20 dark:bg-slate-950/30 dark:hover:bg-white/15"
            onClick={() =>
              dispatch(updateMode(mode === 'day' ? 'night' : 'day'))
            }
          >
            {mode === 'day' ? <MoonStarIcon /> : <SunIcon />}
          </Button>
        </div>

        <section className="mx-auto my-auto w-full max-w-[440px] rounded-3xl border border-border/70 bg-background/80 p-6 backdrop-blur-sm sm:p-8">
          <Logo className="justify-center mb-7" size="lg" />

          {isAuthTabsVisible && (
            <nav className="mb-7 grid grid-cols-2 gap-1 border bg-muted/50 dark:bg-input/20 p-1 rounded-full">
              {[
                { to: '/login', label: 'Вход', active: variant === 'login' },
                {
                  to: '/register',
                  label: 'Регистрация',
                  active: variant === 'register',
                },
              ].map(({ to, label, active }) => (
                <Button
                  key={to}
                  asChild
                  variant="ghost"
                  className={cn(
                    'h-10 rounded-full text-xs text-muted-foreground sm:text-sm hover:bg-transparent!',
                    active &&
                      'bg-muted text-foreground shadow-xs hover:bg-muted! dark:bg-primary/20 dark:text-primary dark:hover:bg-primary/10!',
                  )}
                >
                  <NavLink
                    to={to}
                    state={{ from: redirectTo }}
                    tabIndex={loading ? -1 : undefined}
                    onClick={(event) => {
                      if (loading) event.preventDefault();
                    }}
                  >
                    {label}
                  </NavLink>
                </Button>
              ))}
            </nav>
          )}

          {variant === 'login' && <LoginForm loading={loading} />}
          {variant === 'register' && <RegisterForm loading={loading} />}
          {variant === 'forgot-password' && (
            <ForgotPasswordForm loading={loading} />
          )}
          {variant === 'reset-password' && (
            <ResetPasswordForm loading={loading} />
          )}
        </section>

        <footer className="shrink-0 text-center text-xs text-white/60">
          © Nord App 2026
        </footer>
      </div>
    </main>
  );
}

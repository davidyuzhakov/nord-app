import {
  EyeIcon,
  EyeOffIcon,
  LockKeyholeIcon,
  MailIcon,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';

interface AuthFieldProps extends ComponentProps<typeof Input> {
  id: string;
  label: string;
  icon: LucideIcon;
  description?: string;
  children?: ReactNode;
  isForgotPassword?: boolean;
}

export function AuthField({
  id,
  label,
  icon: Icon,
  description,
  children,
  isForgotPassword,
  className,
  ...props
}: AuthFieldProps) {
  return (
    <div className="space-y-2.5">
      <Label
        htmlFor={id}
        className="text-xs font-semibold flex justify-between items-cente"
      >
        {label}
        {isForgotPassword && (
          <Link
            className="text-muted-foreground hover:text-foreground duration-200 h-full focus:outline-none"
            to={'/forgot-password'}
          >
            Забыли пароль?
          </Link>
        )}
      </Label>
      <div className="relative rounded-md bg-muted dark:bg-input/30">
        <Icon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id={id}
          className={cn(
            'pl-11 pr-4 py-6 bg-transparent dark:bg-transparent dark:focus:border-ring text-sm shadow-none',
            className,
          )}
          {...props}
        />
        {children}
      </div>
      {description && (
        <p id={`${id}-description`} className="text-xs text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}

type PasswordFieldProps = Omit<
  ComponentProps<typeof AuthField>,
  'icon' | 'type' | 'minLength' | 'maxLength' | 'required'
>;

export function PasswordField({
  disabled,
  className,
  ...props
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <AuthField
      {...props}
      icon={LockKeyholeIcon}
      type={visible ? 'text' : 'password'}
      minLength={8}
      maxLength={128}
      className={cn('pr-13', className)}
      disabled={disabled}
      required
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
        className="absolute top-1/2 right-1 size-11 -translate-y-1/2 rounded-lg text-muted-foreground"
        disabled={disabled}
        onClick={() => setVisible((prev) => !prev)}
      >
        {visible ? (
          <EyeOffIcon className="size-5" />
        ) : (
          <EyeIcon className="size-5" />
        )}
      </Button>
    </AuthField>
  );
}

export function EmailField({ disabled }: { disabled: boolean }) {
  return (
    <AuthField
      id="auth-email"
      name="email"
      label="Email"
      icon={MailIcon}
      type="email"
      autoComplete="email"
      inputMode="email"
      autoCapitalize="none"
      spellCheck={false}
      placeholder="name@example.com"
      disabled={disabled}
      required
    />
  );
}

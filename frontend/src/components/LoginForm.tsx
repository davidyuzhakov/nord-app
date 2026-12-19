import { useAppDispatch } from '@/store/hooks';
import { loginUser } from '@/store/reducers/userSlice';
import type { FormEvent } from 'react';
import { EmailField, PasswordField } from './AuthFields';
import { Button } from './ui/button';
import { Spinner } from './ui/spinner';

export function LoginForm({ loading }: { loading: boolean }) {
  const dispatch = useAppDispatch();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const formData = new FormData(event.currentTarget);
    dispatch(
      loginUser({
        email: String(formData.get('email') ?? ''),
        password: String(formData.get('password') ?? ''),
      }),
    );
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <EmailField disabled={loading} />
      <PasswordField
        id="auth-password"
        name="password"
        label="Пароль"
        isForgotPassword
        autoComplete="current-password"
        placeholder="Введите пароль"
        disabled={loading}
      />
      <Button type="submit" disabled={loading} className="submitButton">
        {loading ? <Spinner /> : 'Войти'}
      </Button>
    </form>
  );
}

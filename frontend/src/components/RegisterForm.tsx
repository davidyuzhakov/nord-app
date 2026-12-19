import { useAppDispatch } from '@/store/hooks';
import { registerUser } from '@/store/reducers/userSlice';
import type { FormEvent } from 'react';
import { AuthField, EmailField, PasswordField } from './AuthFields';
import { UserRoundIcon } from 'lucide-react';
import { Button } from './ui/button';
import { Spinner } from './ui/spinner';

export function RegisterForm({ loading }: { loading: boolean }) {
  const dispatch = useAppDispatch();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const formData = new FormData(event.currentTarget);
    dispatch(
      registerUser({
        fullName: String(formData.get('fullName') ?? '').trim(),
        email: String(formData.get('email') ?? ''),
        password: String(formData.get('password') ?? ''),
      }),
    );
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <AuthField
        id="auth-name"
        name="fullName"
        label="Фамилия и имя"
        icon={UserRoundIcon}
        type="text"
        autoComplete="name"
        placeholder="Иванов Иван"
        minLength={5}
        maxLength={100}
        disabled={loading}
        required
      />
      <EmailField disabled={loading} />
      <PasswordField
        id="auth-password"
        name="password"
        label="Пароль"
        autoComplete="new-password"
        placeholder="Придумайте пароль"
        description="Не менее 8 символов"
        disabled={loading}
      />
      <Button type="submit" disabled={loading} className="submitButton">
        {loading ? <Spinner /> : 'Создать аккаунт'}
      </Button>
    </form>
  );
}

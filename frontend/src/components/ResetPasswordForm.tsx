import { useAppDispatch } from '@/store/hooks';
import { resetPasswordUser } from '@/store/reducers/userSlice';
import type { FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PasswordField } from './AuthFields';
import { Button } from './ui/button';
import { Spinner } from './ui/spinner';
import { ArrowLeft } from 'lucide-react';

export function ResetPasswordForm({ loading }: { loading: boolean }) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const token = searchParams.get('token');
    const formData = new FormData(event.currentTarget);
    const newPassword = String(formData.get('password') ?? '');
    const confirmation = String(formData.get('passwordConfirmation') ?? '');

    if (!token) {
      toast.error('Ссылка для сброса пароля недействительна.');
      return;
    }

    if (newPassword !== confirmation) {
      toast.error('Пароли не совпадают.');
      return;
    }

    const action = await dispatch(resetPasswordUser({ token, newPassword }));
    if (resetPasswordUser.fulfilled.match(action)) {
      toast.success('Пароль успешно изменён.');
      navigate('/login', { replace: true });
    }
  };

  return (
    <>
      <div className="mb-7 text-center">
        <h1 className="mb-1 text-[23px] font-semibold">Установка пароля</h1>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        <PasswordField
          id="auth-password"
          name="password"
          label="Новый пароль"
          autoComplete="new-password"
          disabled={loading}
        />
        <PasswordField
          id="auth-re-password"
          name="passwordConfirmation"
          label="Повторите пароль"
          autoComplete="new-password"
          disabled={loading}
        />
        <Button type="submit" disabled={loading} className="submitButton">
          {loading ? <Spinner /> : 'Установить'}
        </Button>
        <Button
          variant={'ghost'}
          type="button"
          onClick={() => navigate('/login')}
          disabled={loading}
          className="w-full hover:bg-transparent! group"
        >
          <ArrowLeft className="size-5 group-hover:-translate-x-1 duration-200" />
          Вернуться ко входу
        </Button>
      </form>
    </>
  );
}

import { useAppDispatch } from '@/store/hooks';
import { forgotPasswordUser } from '@/store/reducers/userSlice';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { EmailField } from './AuthFields';
import { Button } from './ui/button';
import { Spinner } from './ui/spinner';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCoolDown } from '@/hooks/useCooldDown';

export function ForgotPasswordForm({ loading }: { loading: boolean }) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isActive, start, secondsLeft } = useCoolDown('cooldown', 60);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading || isActive) return;

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email'));

    const action = await dispatch(forgotPasswordUser({ email }));
    if (forgotPasswordUser.fulfilled.match(action)) {
      start();
      toast.success(
        'Если аккаунт с таким адресом существует, мы отправили ссылку для сброса пароля.',
      );
    }
  };

  return (
    <>
      <div className="mb-7 text-center">
        <h1 className="mb-1 text-[23px] font-semibold">
          Восстановление пароля
        </h1>
        <p className="text-[13px] leading-tight text-foreground/70">
          Введите вашу почту, и мы отправим <br /> ссылку для сброса пароля.
        </p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        <EmailField disabled={loading} />
        <Button
          type="submit"
          disabled={loading || isActive}
          className="submitButton"
        >
          {isActive ? (
            `Повторить через ${secondsLeft} сек.`
          ) : loading ? (
            <Spinner />
          ) : (
            'Восстановить'
          )}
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

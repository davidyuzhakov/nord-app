import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createChurchThunk } from '@/store/reducers/churchSlice';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  HouseIcon,
  UserPlus2Icon,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

type WelcomeMode = 'menu' | 'create' | 'join';

function extractInviteToken(rawValue: string): string | null {
  const value = rawValue.trim();
  if (!value) return null;

  const match = value.match(/\/connect\/([^/?#]+)/);
  if (match?.[1]) return match[1];

  if (!value.includes('/') && !value.includes(' ')) return value;

  return null;
}

export default function WelcomePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading } = useAppSelector((state) => state.church);
  const hasChurch = useAppSelector((state) =>
    Boolean(state.user.current?.activeChurchId),
  );
  const [mode, setMode] = useState<WelcomeMode>('menu');
  const [churchName, setChurchName] = useState('');
  const [inviteInput, setInviteInput] = useState('');
  const [inviteError, setInviteError] = useState<string | null>(null);

  const handleCreateSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = churchName.trim();
    if (loading || !name) return;

    const result = await dispatch(createChurchThunk({ name }));
    if (createChurchThunk.fulfilled.match(result)) {
      navigate('/', { replace: true });
    }
  };

  const handleJoinSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = extractInviteToken(inviteInput);

    if (!token) {
      toast.error('Вставьте корректную ссылку-приглашение');
      return;
    }

    navigate(`/connect/${encodeURIComponent(token)}`);
  };

  return (
    <main className="flex flex-1 flex-col gap-8 pt-10 pb-3">
      {mode === 'create' ? (
        <section className="flex w-full flex-1 flex-col justify-center">
          <Button
            type="button"
            variant="ghost"
            className="mb-6 w-fit self-start px-0 text-white/70 hover:bg-transparent hover:text-white has-[>svg]:px-0"
            disabled={loading}
            onClick={() => setMode('menu')}
          >
            <ArrowLeftIcon />
            Назад
          </Button>
          <form className="space-y-6" onSubmit={handleCreateSubmit}>
            <div className="space-y-3">
              <Label
                htmlFor="church-name"
                className="text-2xl leading-snug font-semibold"
              >
                Название церкви
              </Label>
              <Input
                id="church-name"
                name="churchName"
                type="text"
                autoComplete="organization"
                autoFocus
                value={churchName}
                onChange={(event) => setChurchName(event.target.value)}
                minLength={1}
                maxLength={30}
                required
                disabled={loading}
                placeholder="Введите название церкви"
                className="h-12 rounded-xl border border-solid border-white/20 bg-white/10 px-4 text-base text-white shadow-none placeholder:text-white/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 md:text-base dark:bg-white/10"
              />
            </div>
            <Button
              type="submit"
              disabled={loading || !churchName.trim()}
              className="h-12 w-full rounded-xl bg-white text-base font-semibold text-slate-950"
            >
              {loading && <Spinner />}
              Подтвердить
            </Button>
          </form>
        </section>
      ) : mode === 'join' ? (
        <section className="flex w-full flex-1 flex-col justify-center">
          <Button
            type="button"
            variant="ghost"
            className="mb-6 w-fit self-start px-0 text-white/70 hover:bg-transparent hover:text-white has-[>svg]:px-0"
            disabled={loading}
            onClick={() => setMode('menu')}
          >
            <ArrowLeftIcon />
            Назад
          </Button>
          <form className="space-y-6" onSubmit={handleJoinSubmit}>
            <div className="space-y-3">
              <Label
                htmlFor="invite-link"
                className="text-2xl leading-snug font-semibold"
              >
                Ссылка приглашения
              </Label>
              <Input
                id="invite-link"
                name="inviteLink"
                type="text"
                autoComplete="off"
                autoFocus
                value={inviteInput}
                onChange={(event) => {
                  setInviteInput(event.target.value);
                  if (inviteError) setInviteError(null);
                }}
                required
                placeholder="Вставьте ссылку"
                className="h-12 rounded-xl border border-solid border-white/20 bg-white/10 px-4 text-base text-white shadow-none placeholder:text-white/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 md:text-base dark:bg-white/10"
              />
              {inviteError && (
                <p className="text-sm text-red-400">{inviteError}</p>
              )}
            </div>
            <Button
              type="submit"
              disabled={!inviteInput.trim()}
              className="h-12 w-full rounded-xl bg-white text-base font-semibold text-slate-950"
            >
              Продолжить
              <ArrowRightIcon className="size-5" />
            </Button>
          </form>
        </section>
      ) : (
        <section className="flex w-full flex-1 flex-col justify-center text-center space-y-4">
          <h1 className="text-5xl leading-none font-bold tracking-tighter sm:text-6xl text-center">
            Добро
            <br />
            пожаловать
          </h1>
          <Button
            type="button"
            className="mt-7 py-6 w-full justify-center rounded-xl bg-white text-base font-semibold text-slate-950 sm:mt-10 group"
            onClick={() => setMode('create')}
          >
            Создать церковь
            <ArrowRightIcon className="size-5 group-hover:translate-x-1 duration-200" />
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-12 w-full justify-center rounded-xl border-none bg-white/15! text-base font-medium text-white! hover:bg-white/20!"
            onClick={() => setMode('join')}
          >
            Присоединиться к церкви
            <UserPlus2Icon className="size-4" />
          </Button>
        </section>
      )}
      {hasChurch && (
        <Button
          type="button"
          variant="ghost"
          className="h-10 self-center rounded-xl px-4 text-sm text-white bg-black/50 hover:bg-black/40 dark:hover:bg-black/40 hover:text-white"
          disabled={loading}
          onClick={() => navigate('/')}
        >
          <HouseIcon />
          На главную
        </Button>
      )}
    </main>
  );
}

import { ChurchItem } from '@/components/ChurchItem';
import { Modal } from '@/components/Modal';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchChurches, switchChurchThunk } from '@/store/reducers/churchSlice';
import {
  SONG_FONT_SIZE,
  updateHideChords,
  updateMode,
  updateSongFontSize,
} from '@/store/reducers/settingsSlice';
import { deleteUser, logoutUser, updateUser } from '@/store/reducers/userSlice';
import {
  LogOutIcon,
  MinusIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  UserRoundIcon,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { current: user, loading } = useAppSelector((state) => state.user);
  const { items: churches, loading: churchesLoading } = useAppSelector(
    (state) => state.church,
  );
  const { mode, hideChords, songFontSize } = useAppSelector(
    (state) => state.settings,
  );
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [inputName, setInputName] = useState('');
  const [switchingChurchId, setSwitchingChurchId] = useState<string | null>(
    null,
  );
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  useEffect(() => {
    dispatch(fetchChurches());
  }, [dispatch]);

  const handleNameSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading || !user) return;

    await dispatch(updateUser({ fullName: inputName.trim() })).unwrap();
    setIsEditOpen(false);
  };

  const handleChurchSwitch = async (churchId: string) => {
    if (
      loading ||
      churchesLoading ||
      switchingChurchId ||
      churchId === user?.activeChurchId
    )
      return;

    setSwitchingChurchId(churchId);
    await dispatch(switchChurchThunk(churchId));
    setSwitchingChurchId(null);
  };

  const logoutHandler = () => {
    dispatch(logoutUser());
  };

  const deleteAccountHandler = async () => {
    if (
      loading ||
      !user ||
      !window.confirm('Удалить аккаунт? Это действие нельзя отменить.')
    )
      return;

    setIsDeletingAccount(true);
    const result = await dispatch(deleteUser());
    if (deleteUser.fulfilled.match(result)) {
      toast.success('Аккаунт успешно удален');
      navigate('/login', { replace: true });
    } else {
      setIsDeletingAccount(false);
    }
  };

  return (
    <main className="min-w-0 space-y-6 px-1 pt-6 pb-24">
      <section className="flex items-start gap-3">
        <Avatar className="size-12">
          <AvatarFallback>
            <UserRoundIcon className="size-6" strokeWidth={1.5} />
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1 space-y-1">
          <h1 className="text-xl select-none leading-snug font-semibold wrap-break-word line-clamp-2">
            {user?.fullName}
          </h1>
          <p
            className="truncate select-none text-sm text-muted-foreground"
            title={user?.email}
          >
            {user?.email}
          </p>
        </div>

        <Modal
          isOpen={isEditOpen}
          onOpenChange={(isOpen) => {
            if (loading) return;
            if (isOpen) setInputName(user?.fullName ?? '');
            setIsEditOpen(isOpen);
          }}
          title="Редактировать имя"
          trigger={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="rounded-full text-muted-foreground border"
              title="Редактировать имя"
              disabled={loading || churchesLoading || !user}
            >
              <PencilIcon />
            </Button>
          }
        >
          <form onSubmit={handleNameSubmit} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="profile-full-name">Фамилия и имя</Label>
              <Input
                id="profile-full-name"
                name="fullName"
                autoComplete="name"
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                minLength={5}
                maxLength={100}
                required
                disabled={loading}
                className="h-10 bg-secondary dark:bg-input/30"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => setIsEditOpen(false)}
              >
                Отмена
              </Button>
              <Button
                type="submit"
                disabled={loading || user?.fullName === inputName}
              >
                {loading && <Spinner />}
                Сохранить
              </Button>
            </div>
          </form>
        </Modal>
      </section>

      <section className="dark:bg-secondary/30 bg-secondary/60 p-4 rounded-lg">
        <h2
          id="profile-settings-title"
          className="mb-1 text-xs font-medium text-muted-foreground"
        >
          Настройки
        </h2>

        <div className="flex min-h-14 items-center justify-between gap-4">
          <Label
            htmlFor="profile-dark-mode"
            className="flex-1 cursor-pointer py-4 font-normal"
          >
            Тёмная тема
          </Label>
          <Switch
            id="profile-dark-mode"
            checked={mode === 'night'}
            onCheckedChange={(checked) =>
              dispatch(updateMode(checked ? 'night' : 'day'))
            }
          />
        </div>

        <Separator className="bg-border/60" />

        <div className="flex min-h-14 items-center justify-between gap-4">
          <Label
            htmlFor="profile-show-chords"
            className="flex-1 cursor-pointer py-4 font-normal"
          >
            Показывать аккорды
          </Label>
          <Switch
            id="profile-show-chords"
            checked={hideChords === 'off'}
            onCheckedChange={(checked) =>
              dispatch(updateHideChords(checked ? 'off' : 'on'))
            }
          />
        </div>

        <Separator className="bg-border/60" />

        <div className="flex items-center justify-between gap-4 pt-4">
          <div className="space-y-1">
            <span id="profile-song-font-size-label" className="text-sm">
              Размер текста песни
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1 rounded-lg bg-muted-foreground/5 p-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={songFontSize <= SONG_FONT_SIZE.min}
              className="disabled:opacity-30"
              onClick={() => dispatch(updateSongFontSize(songFontSize - 1))}
            >
              <MinusIcon />
            </Button>
            <output className="min-w-10 text-center text-xs font-medium tabular-nums">
              {songFontSize} px
            </output>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="disabled:opacity-30"
              disabled={songFontSize >= SONG_FONT_SIZE.max}
              onClick={() => dispatch(updateSongFontSize(songFontSize + 1))}
            >
              <PlusIcon />
            </Button>
          </div>
        </div>
      </section>

      <section className="space-y-5 dark:bg-secondary/30 bg-secondary/60 p-4 rounded-lg">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="profile-churches-title"
            className="text-xs font-medium text-muted-foreground"
          >
            Мои церкви
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="py-0 h-auto gap-1 px-2 text-xs text-muted-foreground hover:bg-transparent dark:hover:bg-transparent"
            disabled={loading || churchesLoading}
            onClick={() => navigate('/welcome')}
          >
            <PlusIcon className="size-3.5" />
            Создать церковь
          </Button>
        </div>

        {churchesLoading && churches.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner />
            Загрузка церквей
          </p>
        ) : (
          <ul className="divide-y divide-border/60 rounded-xl">
            {churches.map((church) => (
              <ChurchItem
                key={church.id}
                id={church.id}
                name={church.name}
                memberCount={church.memberCount}
                isCurrent={church.id === user?.activeChurchId}
                isCreator={church.createdById === user?.id}
                onSwitch={() => handleChurchSwitch(church.id)}
                isSwitching={switchingChurchId === church.id}
                disabled={loading || churchesLoading || !!switchingChurchId}
                inviteUrl={
                  church.createdById === user?.id
                    ? `${window.location.origin}/connect/${encodeURIComponent(church.inviteToken)}`
                    : undefined
                }
              />
            ))}
          </ul>
        )}
      </section>

      <div className="flex w-full gap-2">
        <Button
          type="button"
          variant="destructive"
          className="flex-1"
          disabled={loading || churchesLoading}
          onClick={deleteAccountHandler}
        >
          {isDeletingAccount ? <Spinner /> : <Trash2Icon />}
          Удалить аккаунт
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="flex-1"
          disabled={loading || churchesLoading}
          onClick={logoutHandler}
        >
          {loading && !isEditOpen ? <Spinner /> : <LogOutIcon />}
          Выйти из аккаунта
        </Button>
      </div>
    </main>
  );
}

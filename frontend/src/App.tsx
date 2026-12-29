import { Route, Routes, useNavigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import { Layout } from './layout/Layout';
import { SectionLayout } from './layout/SectionLayout';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { fetchCurrentUser } from './store/reducers/userSlice';
import { lazy, Suspense, useEffect } from 'react';
import { Loading } from './components/Loading';
import { Button } from './components/ui/button';
import { Toaster } from './components/ui/sonner';
import { ProtectedRoute } from './components/ProtectedRoute';
import { OnboardingLayout } from './layout/OnboardingLayout';
import { useErrorToasts } from './hooks/useErrorToasts';

const MutationProgramPage = lazy(() => import('./pages/MutationProgramPage'));
const MutationSongPage = lazy(() => import('./pages/MutationSongPage'));
const SongDetailPage = lazy(() => import('./pages/SongDetailPage'));
const LiveModePage = lazy(() => import('./pages/LiveModePage'));
const SongsPage = lazy(() => import('./pages/SongsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const WelcomePage = lazy(() => import('./pages/WelcomePage'));
const ConnectPage = lazy(() => import('./pages/ConnectPage'));

function App() {
  const mode = useAppSelector((state) => state.settings.mode);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  useErrorToasts();

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  useEffect(() => {
    document.body.classList.toggle('dark', mode === 'night');

    const webApp = window.Telegram?.WebApp;
    if (
      webApp &&
      (webApp.platform === 'ios' || webApp.platform === 'android')
    ) {
      const backgroundColor = getComputedStyle(document.body)
        .getPropertyValue('--background')
        .trim();
      if (backgroundColor) webApp.setHeaderColor(backgroundColor);
    }
  }, [mode]);

  return (
    <div className="translate-z-0 h-[80vh]">
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="live-mode" element={<LiveModePage />} />
              <Route path="songs" element={<SongsPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="song/:id" element={<SongDetailPage />} />
            </Route>
            <Route element={<OnboardingLayout />}>
              <Route path="welcome" element={<WelcomePage />} />
              <Route path="connect/:inviteToken" element={<ConnectPage />} />
            </Route>
            <Route element={<SectionLayout title="Новая программа" />}>
              <Route path="program/create" element={<MutationProgramPage />} />
            </Route>
            <Route element={<SectionLayout title="Редактирование" />}>
              <Route
                path="program/:id/edit"
                element={<MutationProgramPage />}
              />
              <Route path="song/:id/edit" element={<MutationSongPage />} />
            </Route>
            <Route element={<SectionLayout title="Создание хвалы" />}>
              <Route path="song/create" element={<MutationSongPage />} />
            </Route>
          </Route>
          <Route
            path="login"
            element={<AuthPage key="login" variant="login" />}
          />
          <Route
            path="register"
            element={<AuthPage key="register" variant="register" />}
          />
          <Route
            path="forgot-password"
            element={
              <AuthPage key="forgot-password" variant="forgot-password" />
            }
          />
          <Route
            path="reset-password"
            element={<AuthPage key="reset-password" variant="reset-password" />}
          />
          <Route
            path="*"
            element={
              <div className="h-screen px-8 flex items-center justify-center">
                <div className="max-w-md mx-auto text-center">
                  <img
                    src="/error-404.png"
                    alt="ошибка"
                    className="mx-auto mb-6 object-contain"
                  />
                  <h1 className="font-medium text-xl mb-4">
                    Страница не найдена
                  </h1>
                  <Button
                    className="active:scale-95 select-none text-white"
                    onClick={() => navigate('/')}
                    type="button"
                  >
                    Вернуться на главную
                  </Button>
                </div>
              </div>
            }
          />
        </Routes>
      </Suspense>
      <Toaster
        position="top-center"
        theme={mode === 'night' ? 'dark' : 'light'}
      />
    </div>
  );
}

export default App;

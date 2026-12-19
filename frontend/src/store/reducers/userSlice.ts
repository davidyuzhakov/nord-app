import {
  createAsyncThunk,
  createSlice,
  isAnyOf,
  type PayloadAction,
} from '@reduxjs/toolkit';
import type { User } from '@/models/User';
import {
  authService,
  type ForgotPasswordDto,
  type LoginDto,
  type RegisterDto,
  type ResetPasswordDto,
  type UpdateUserDto,
} from '@/services/authService';
import { getError, type AppError } from '@/utils/getError';

interface UserState {
  current: User | null;
  loading: boolean;
  error: AppError | null;
}

interface UserThunkConfig {
  state: { user: UserState };
  rejectValue: AppError;
}

const initialState: UserState = {
  current: null,
  loading: true,
  error: null,
};

export const fetchCurrentUser = createAsyncThunk<
  User | null,
  void,
  UserThunkConfig
>('user/fetchCurrent', async (_, { rejectWithValue }) => {
  try {
    return await authService.me();
  } catch (error) {
    const authError = getError(error);
    if (authError.status === 401) return null;
    return rejectWithValue(authError);
  }
});

export const loginUser = createAsyncThunk<User, LoginDto, UserThunkConfig>(
  'user/login',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.login(payload);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const registerUser = createAsyncThunk<
  User,
  RegisterDto,
  UserThunkConfig
>('user/register', async (payload, { rejectWithValue }) => {
  try {
    return await authService.register(payload);
  } catch (error) {
    return rejectWithValue(getError(error));
  }
});

export const forgotPasswordUser = createAsyncThunk<
  void,
  ForgotPasswordDto,
  UserThunkConfig
>('user/forgotPassword', async (payload, { rejectWithValue }) => {
  try {
    await authService.forgotPassword(payload);
  } catch (error) {
    console.log(getError(error));
    return rejectWithValue(getError(error));
  }
});

export const resetPasswordUser = createAsyncThunk<
  void,
  ResetPasswordDto,
  UserThunkConfig
>('user/resetPassword', async (payload, { rejectWithValue }) => {
  try {
    await authService.resetPassword(payload);
  } catch (error) {
    return rejectWithValue(getError(error));
  }
});

export const updateUser = createAsyncThunk<
  User,
  UpdateUserDto,
  UserThunkConfig
>(
  'user/update',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.updateMe(payload);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
  { condition: (_, { getState }) => !getState().user.loading },
);

export const deleteUser = createAsyncThunk<void, void, UserThunkConfig>(
  'user/delete',
  async (_, { rejectWithValue }) => {
    try {
      await authService.delete();
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
  {
    condition: (_, { getState }) => !getState().user.loading,
  },
);

export const logoutUser = createAsyncThunk<null, void, UserThunkConfig>(
  'user/logout',
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
      return null;
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
  {
    condition: (_, { getState }) => !getState().user.loading,
  },
);

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setActiveChurchId: (state, action: PayloadAction<string | null>) => {
      if (state.current) state.current.activeChurchId = action.payload;
    },
    clearUserError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteUser.fulfilled, (state) => {
        state.current = null;
        state.loading = false;
        state.error = null;
      })
      .addMatcher(
        isAnyOf(
          fetchCurrentUser.pending,
          loginUser.pending,
          registerUser.pending,
          updateUser.pending,
          logoutUser.pending,
          forgotPasswordUser.pending,
          resetPasswordUser.pending,
          deleteUser.pending,
        ),
        (state) => {
          state.loading = true;
          state.error = null;
        },
      )
      .addMatcher(
        isAnyOf(
          fetchCurrentUser.fulfilled,
          loginUser.fulfilled,
          registerUser.fulfilled,
          updateUser.fulfilled,
          logoutUser.fulfilled,
        ),
        (state, action) => {
          state.current = action.payload;
          state.loading = false;
        },
      )
      .addMatcher(
        isAnyOf(forgotPasswordUser.fulfilled, resetPasswordUser.fulfilled),
        (state) => {
          state.loading = false;
        },
      )
      .addMatcher(
        isAnyOf(
          fetchCurrentUser.rejected,
          loginUser.rejected,
          registerUser.rejected,
          updateUser.rejected,
          logoutUser.rejected,
          forgotPasswordUser.rejected,
          resetPasswordUser.rejected,
          deleteUser.rejected,
        ),
        (state, action) => {
          state.loading = false;
          state.error = action.payload ?? getError(action.error);
        },
      );
  },
});

export const { clearUserError, setActiveChurchId } = userSlice.actions;

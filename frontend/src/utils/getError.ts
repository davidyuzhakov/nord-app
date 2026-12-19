import { isAxiosError } from 'axios';

const genericErrorMessage = 'Ошибка на стороне сервера. Попробуйте позже.';

export interface Error {
  status: number | null;
  messages: string | null;
}

export function getError(error: unknown): Error {
  if (!isAxiosError(error)) {
    return {
      status: null,
      messages: genericErrorMessage,
    };
  }

  if (!error.response) {
    return {
      status: null,
      messages: null,
    };
  }

  return {
    status: error.response?.status ?? null,
    messages: error.response.data.message,
  };
}

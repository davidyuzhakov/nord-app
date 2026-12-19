import { isAxiosError } from 'axios';

const genericErrorMessage = 'Ошибка на стороне сервера. Попробуйте позже.';

export interface AppError {
  status: number | null;
  messages: string | null;
}

export function getError(error: unknown): AppError {
  if (!isAxiosError<{ message?: string | string[] }>(error)) {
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

  const { status, data } = error.response;
  const rawMessage = data?.message;
  const message = Array.isArray(rawMessage) ? rawMessage[0] : rawMessage;

  const isDefaultServerError =
    typeof message !== 'string' ||
    !message.trim() ||
    message === 'Internal server error';

  return {
    status,
    messages: isDefaultServerError ? genericErrorMessage : message,
  };
}

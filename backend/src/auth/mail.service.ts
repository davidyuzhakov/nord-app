import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;

  constructor() {
    this.transporter = createTransport({
      host: process.env.SMTP_HOST ?? 'smtp.resend.com',
      port: Number(process.env.SMTP_PORT) || 465,
      secure: true,
      auth: {
        user: process.env.SMTP_USER || 'resend',
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  async sendPasswordResetEmail(email: string, resetUrl: string) {
    try {
      await this.transporter.sendMail({
        from: 'Nord App <noreply@nord-app.ru>',
        to: email,
        subject: 'Сброс пароля',
        text: [
          'Чтобы задать новый пароль, перейдите по ссылке:',
          resetUrl,
          'Ссылка действует 30 минут.',
          'Если вы не запрашивали сброс пароля, просто проигнорируйте это письмо.',
        ].join('\n\n'),
        html: `
          <!doctype html>
          <html lang="ru">
            <body style="margin: 0; padding: 0; color: #151515; background-color: #ffffff; font-family: Arial, Helvetica, sans-serif;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="padding: 32px 16px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 480px; border-radius: 12px;">
                      <tr>
                        <td>
                          <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                            <tr>
                              <td style="padding-right: 8px; vertical-align: middle;">
                                <img
                                  src="https://nord-app.ru/logo.png"
                                  width="40"
                                  height="40"
                                  alt=""
                                  style="display: block; width: 40px; height: 40px; border-radius: 50%;"
                                />
                              </td>
                              <td style="vertical-align: middle; font-size: 20px; line-height: 1; font-weight: 700; letter-spacing: -0.5px; white-space: nowrap;">
                                Nord App<span style="display: inline-block; width: 6px; height: 6px; margin-left: 2px; vertical-align: -1px; background-color: #1c8fd6; border-radius: 50%; font-size: 0; line-height: 0;"></span>
                              </td>
                            </tr>
                          </table>

                          <h1 style="margin: 32px 0 12px; font-size: 20px; line-height: 1.3; font-weight: 700;">
                            Сброс пароля
                          </h1>

                          <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                            <tr>
                              <td align="center" style="border-radius: 12px; background-color: #1c8fd6;">
                                <a
                                  href="${resetUrl}"
                                  style="display: inline-block; padding: 13px 20px; color: #ffffff; font-size: 14px; line-height: 1.2; font-weight: 600; text-decoration: none;"
                                >
                                  Создать новый пароль
                                </a>
                              </td>
                            </tr>
                          </table>

                          <p style="margin: 12px 0 0; color: #666666; font-size: 13px; line-height: 1.6;">
                            Если вы не запрашивали сброс пароля, просто проигнорируйте это письмо.
                            Ваш пароль останется прежним.
                          </p>

                          <hr style="margin: 28px 0 16px; border: 0; border-top: 1px solid #eeeeee;" />

                          <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.5;">
                            Это автоматическое письмо, отвечать на него не нужно.
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </body>
          </html>
        `,
      });
    } catch (error) {
      this.logger.error('Ошибка отправки письма', error);
      throw new InternalServerErrorException('Не удалось отправить письмо');
    }
  }
}

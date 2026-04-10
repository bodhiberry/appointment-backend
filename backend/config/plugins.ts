import type { Core } from '@strapi/strapi';

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Plugin => ({
  email: {
    config: {
      provider: 'nodemailer',
      providerOptions: {
        host: env('ZOHO_SMTP_HOST', 'smtp.zoho.com'),
        port: env.int('ZOHO_SMTP_PORT', 465),
        secure: env.bool('ZOHO_SMTP_SECURE', true),
        auth: {
          user: env('ZOHO_SMTP_USER'),
          pass: env('ZOHO_SMTP_PASSWORD'),
        },
      },
      settings: {
        defaultFrom: env('ZOHO_SMTP_USER'),
        defaultReplyTo: env('ZOHO_SMTP_USER'),
      },
    },
  },
});

export default config;

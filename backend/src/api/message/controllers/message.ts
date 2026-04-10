/**
 * message controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController(
  'api::message.message',
  ({ strapi }) => ({
    async submit(ctx) {
      const payload = ctx.request.body?.data ?? ctx.request.body;
      const name = payload?.name?.trim();
      const email = payload?.email?.trim();
      const mobile = payload?.mobile?.trim();
      const message = payload?.message?.trim();

      if (!name || !email || !message) {
        return ctx.badRequest('name, email and message are required.');
      }

      const entry = await strapi.entityService.create('api::message.message', {
        data: {
          name,
          email,
          mobile,
          message,
        },
      });

      const toAddress = process.env.ZOHO_RECEIVER_EMAIL || process.env.ZOHO_SMTP_USER;
      if (toAddress) {
        await strapi.plugin('email').service('email').send({
          to: toAddress,
          replyTo: email,
          subject: `New contact message from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\nMobile: ${mobile || 'N/A'}\n\nMessage:\n${message}`,
          html: `
            <h2>New Contact Message</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Mobile:</strong> ${mobile || 'N/A'}</p>
            <p><strong>Message:</strong></p>
            <p>${message.replace(/\n/g, '<br/>')}</p>
          `,
        });
      }

      ctx.send({
        data: {
          id: entry.id,
        },
        message: 'Message received',
      });
    },
  }),
);

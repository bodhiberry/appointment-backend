import type { Core } from '@strapi/strapi';

/**
 * Ensures anonymous frontend requests can read published Profilecontent.
 * Without this, GET /api/profilecontent returns 403 unless you tick Public in Admin.
 */
async function ensurePublicProfileRead(strapi: Core.Strapi) {
  const publicRole = await strapi.db
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' } });

  if (!publicRole) {
    strapi.log.warn('users-permissions: public role not found; skip profile API grant');
    return;
  }

  const action = 'api::profilecontent.profilecontent.find';

  const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
    where: { role: publicRole.id, action },
  });

  if (existing) return;

  await strapi.db.query('plugin::users-permissions.permission').create({
    data: { action, role: publicRole.id },
  });

  strapi.log.info(`users-permissions: enabled Public → ${action}`);
}

export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensurePublicProfileRead(strapi);
  },
};

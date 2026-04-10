import Image from "next/image";
import Form from "@/components/Form";
import {
  contentItemsFromZone,
  fetchProfileContent,
  getMediaUrl,
  normalizeStrapiMedia,
} from "@/lib/strapi";

import { BlocksRenderer } from "@strapi/blocks-react-renderer";
import { ExternalLink, Link as LinkIcon, Info } from "lucide-react";

export default async function Home() {
  const profile = await fetchProfileContent();
  const media = normalizeStrapiMedia(profile?.Image);
  const profileImage = getMediaUrl(media?.url);
  const profileAlt =
    media?.alternativeText?.trim() || profile?.headline?.trim() || "Profile";
  const eyebrow = profile?.eyebrow?.trim();
  const headline = profile?.headline?.trim();
  const contactTitle = profile?.contactTitle?.trim();
  const contactDescription = profile?.contactDescription?.trim();
  const imagePlaceholder = profile?.imagePlaceholder?.trim();
  const contentItems = contentItemsFromZone(profile?.Content);
  const profileDetailsTitle = profile?.profileDetailsTitle?.trim();
  const profileDetailItems = contentItemsFromZone(profile?.profileDetails);

  const renderItem = (item: any) => {
    switch (item.type) {
      case "rich-text":
        return (
          <div key={item.key} className="prose prose-slate max-w-none prose-sm sm:prose-base">
            <BlocksRenderer 
              content={item.content} 
              blocks={{
                paragraph: ({ children }) => (
                  <p className="mb-4 leading-7 text-slate-700 last:mb-0">
                    {children}
                  </p>
                ),
                heading: ({ children, level }) => {
                  switch (level) {
                    case 1:
                      return <h1 className="mb-4 text-2xl font-bold text-slate-900">{children}</h1>;
                    case 2:
                      return <h2 className="mb-3 text-xl font-semibold text-slate-900">{children}</h2>;
                    default:
                      return <h3 className="mb-2 text-lg font-medium text-slate-900">{children}</h3>;
                  }
                },
                list: ({ children, format }) => {
                  if (format === 'ordered') {
                    return <ol className="mb-4 list-decimal pl-6 space-y-2 text-slate-700">{children}</ol>;
                  }
                  return <ul className="mb-4 list-disc pl-6 space-y-2 text-slate-700">{children}</ul>;
                },
              }}
            />
          </div>
        );
      case "text":
        return (
          <p key={item.key} className="text-sm leading-7 text-slate-700 sm:text-base">
            {item.text}
          </p>
        );
      case "list":
        return (
          <ul key={item.key} className="list-inside list-disc space-y-2 text-sm leading-7 text-slate-700 sm:text-base">
            {item.text.split("\n").map((line: string, i: number) => {
              const trimmed = line.trim();
              if (!trimmed) return null;
              const content = trimmed.replace(/^[-•*]\s*/, "");
              return <li key={`${item.key}-li-${i}`}>{content}</li>;
            })}
          </ul>
        );
      case "link":
        return (
          <div key={item.key} className="mt-2">
            <a
              href={item.url}
              target={item.isExternal ? "_blank" : undefined}
              rel={item.isExternal ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <LinkIcon size={16} />
              {item.label}
              {item.isExternal && <ExternalLink size={14} className="opacity-60" />}
            </a>
          </div>
        );
      case "attribute":
        return (
          <div key={item.key} className="flex flex-col gap-1 rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
            {item.label && (
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {item.label}
              </span>
            )}
            {item.value && (
              <span className="text-sm font-medium text-slate-900 sm:text-base">
                {item.value}
              </span>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 pb-10 pt-6 sm:px-6 lg:gap-10 lg:px-8">
      <section
        id="about"
        className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="relative h-40 w-40 overflow-hidden rounded-full border-4 border-white bg-slate-200 shadow-lg ring-1 ring-slate-200 sm:h-48 sm:w-48">
            {profileImage ? (
              <Image
                src={profileImage}
                alt={profileAlt}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 640px) 160px, 192px"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-slate-100 px-4 text-center text-sm font-medium text-slate-500">
                {imagePlaceholder || "\u00a0"}
              </div>
            )}
          </div>
          {(eyebrow || headline) && (
            <div className="space-y-2">
              {eyebrow && (
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  {eyebrow}
                </p>
              )}
              {headline && (
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {headline}
                </h1>
              )}
            </div>
          )}
        </div>
      </section>

      {contentItems.length > 0 && (
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {contentItems.filter(i => i.type === 'attribute').map(renderItem)}
            </div>
            <div className="space-y-6">
              {contentItems.filter(i => i.type !== 'attribute').map(renderItem)}
            </div>
          </div>
        </section>
      )}

      {profileDetailItems.length > 0 && (
        <section
          id="profile-details"
          className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
        >
          {profileDetailsTitle && (
            <h2 className="mb-4 text-lg font-semibold text-slate-900 sm:text-xl">
              {profileDetailsTitle}
            </h2>
          )}
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {profileDetailItems.filter(i => i.type === 'attribute').map(renderItem)}
            </div>
            <div className="space-y-6">
              {profileDetailItems.filter(i => i.type !== 'attribute').map(renderItem)}
            </div>
          </div>
        </section>
      )}

      <section
        id="contact"
        className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
      >
        {(contactTitle || contactDescription) && (
          <div className="mb-6 space-y-2">
            {contactTitle && (
              <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                {contactTitle}
              </h2>
            )}
            {contactDescription && (
              <p className="whitespace-pre-line text-sm text-slate-600 sm:text-base">
                {contactDescription}
              </p>
            )}
          </div>
        )}
        <Form />
      </section>
    </div>
  );
}

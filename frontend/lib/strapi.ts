const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL ?? "http://localhost:1337";
const STRAPI_TOKEN = process.env.STRAPI_API_TOKEN;

/** Avoid hanging the dev server if Strapi is down or unreachable */
const FETCH_TIMEOUT_MS = 8000;

export type DynamicZoneItem = {
  __component?: string;
  component?: string;
  id?: number;
  documentId?: string;
  text?: string;
  Text?: string;
  label?: string;
  url?: string;
  isExternal?: boolean;
  value?: string;
  icon?: string;
  content?: any[];
};

export type ProfileData = {
  eyebrow?: string | null;
  headline?: string | null;
  contactTitle?: string | null;
  contactDescription?: string | null;
  imagePlaceholder?: string | null;
  profileDetailsTitle?: string | null;
  Image?: unknown;
  Content?: DynamicZoneItem[];
  profileDetails?: DynamicZoneItem[];
};

function strapiBaseUrl() {
  return STRAPI_URL.replace(/\/$/, "");
}

export function getMediaUrl(url?: string | null) {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  return `${strapiBaseUrl()}${url}`;
}

/** Normalize Strapi 5 media (flat or nested) */
export function normalizeStrapiMedia(image: unknown): {
  url?: string;
  alternativeText?: string | null;
} | null {
  if (!image || typeof image !== "object") return null;

  const img = image as Record<string, unknown>;

  // 1. Direct URL (Strapi 5 flat format or nested item)
  if (typeof img.url === "string") {
    return {
      url: img.url,
      alternativeText: (img.alternativeText as string | null | undefined) ?? null,
    };
  }

  // 2. Data wrapper (Strapi 4 or some Strapi 5 configurations)
  const data = img.data as Record<string, unknown> | undefined;
  if (data) {
    const attrs = data.attributes as Record<string, unknown> | undefined;
    
    // Check attributes.url (Strapi 4)
    if (attrs && typeof attrs.url === "string") {
      return {
        url: attrs.url,
        alternativeText: (attrs.alternativeText as string | null | undefined) ?? null,
      };
    }
    
    // Check data.url directly
    if (typeof data.url === "string") {
      return {
        url: data.url,
        alternativeText: (data.alternativeText as string | null | undefined) ?? null,
      };
    }
  }

  // 3. Fallback to formats (e.g. small, thumbnail)
  const formats = img.formats as Record<string, any> | undefined;
  if (formats) {
    const preferredOrder = ['large', 'medium', 'small', 'thumbnail'];
    for (const format of preferredOrder) {
      if (formats[format] && typeof formats[format].url === "string") {
        return {
          url: formats[format].url,
          alternativeText: (img.alternativeText as string | null | undefined) ?? null,
        };
      }
    }
  }

  return null;
}

function unwrapData<T>(raw: unknown): T | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if ("attributes" in o && o.attributes && typeof o.attributes === "object") {
    return o.attributes as T;
  }
  return raw as T;
}

function componentUid(item: DynamicZoneItem): string {
  return (item.__component ?? item.component ?? "").trim();
}

export function blockText(item: DynamicZoneItem): string {
  const t = item.text ?? item.Text;
  return typeof t === "string" ? t.trim() : "";
}

export type PageContentItem = {
  key: string;
  type: "text" | "list" | "link" | "attribute" | "rich-text";
  text?: string;
  label?: string;
  url?: string;
  isExternal?: boolean;
  value?: string;
  icon?: string;
  content?: any[];
};

export function contentItemsFromZone(
  zone: DynamicZoneItem[] | undefined,
): PageContentItem[] {
  if (!zone?.length) return [];
  return zone
    .map((item, index) => {
      const uid = componentUid(item);
      const idPart = item.documentId ?? item.id ?? index;
      const key = `${uid || "block"}-${idPart}-${index}`;

      if (uid === "text.text" || uid.endsWith(".text")) {
        const text = blockText(item);
        if (!text) return null;
        return { key, type: "text", text } as const;
      }

      if (uid === "list.list" || uid.endsWith(".list")) {
        const text = blockText(item);
        if (!text) return null;
        return { key, type: "list", text } as const;
      }

      if (uid === "links.link" || uid.endsWith(".link")) {
        if (!item.label || !item.url) return null;
        return {
          key,
          type: "link",
          label: item.label,
          url: item.url,
          isExternal: item.isExternal,
        } as const;
      }

      if (uid === "profile.attribute" || uid.endsWith(".attribute")) {
        if (!item.label && !item.value) return null;
        return {
          key,
          type: "attribute",
          label: item.label || "",
          value: item.value || "",
          icon: item.icon,
        } as const;
      }

      if (uid === "shared.rich-text" || uid.endsWith(".rich-text")) {
        if (!item.content) return null;
        return {
          key,
          type: "rich-text",
          content: item.content,
        } as const;
      }

      return null;
    })
    .filter(Boolean) as PageContentItem[];
}

export async function fetchProfileContent(): Promise<ProfileData | null> {
  const url = `${strapiBaseUrl()}/api/profilecontent?populate=*`;

  const init: RequestInit & { next?: { revalidate: number } } = {
    headers: {
      ...(STRAPI_TOKEN ? { Authorization: `Bearer ${STRAPI_TOKEN}` } : {}),
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  };

  if (process.env.NODE_ENV === "development") {
    init.cache = "no-store";
  } else {
    init.next = { revalidate: 60 };
  }

  try {
    const response = await fetch(url, init);
    if (!response.ok) return null;
    const payload = (await response.json()) as { data?: unknown };
    const raw = payload.data;
    if (!raw) return null;
    return unwrapData<ProfileData>(raw);
  } catch {
    return null;
  }
}

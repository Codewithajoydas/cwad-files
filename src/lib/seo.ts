import type { Metadata } from "next";

export const SITE_URL = "https://cwad-files.codewithajoydas.in";
export const SITE_NAME = "CWAD Files";

type ToolMetadataOptions = {
  title: string;
  description: string;
  path: string;
  category: string;
  keywords: string[];
};

export function createToolMetadata({
  title,
  description,
  path,
  category,
  keywords,
}: ToolMetadataOptions): Metadata {
  const url = `${SITE_URL}${path}`;

  return {
    title,
    description,
    keywords,
    category,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: SITE_NAME,
      locale: "en_US",
      images: [
        {
          url: "/icon-512.png",
          width: 512,
          height: 512,
          alt: `${title} - CWAD Files`,
        },
      ],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: ["/icon-512.png"],
    },
  };
}

export function createToolJsonLd({
  title,
  description,
  path,
  category,
}: Omit<ToolMetadataOptions, "keywords">) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: title,
    description,
    applicationCategory: category,
    operatingSystem: "Any",
    url: `${SITE_URL}${path}`,
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: {
      "@type": "Organization",
      name: "CodeWithAjoyDas",
      url: "https://codewithajoydas.in",
    },
  };
}

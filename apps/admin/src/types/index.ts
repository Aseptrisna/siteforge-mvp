// These types will be derived from packages/shared but can be adapted for frontend use

export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface Seo {
  title: string;
  description: string;
}

export interface Site {
  id: string;
  name: string;
  slug: string;
  owner: string; // User ID
  isPublished: boolean;
  publishedUrl?: string;
  seo?: Seo;
  createdAt: string;
  updatedAt: string;
}

export interface SectionProps {
  [key: string]: any;
}

export interface Section {
  _id: string; // Mongoose auto-generates _id for subdocuments
  type: string;
  props: SectionProps;
}

export interface Page {
  id: string;
  site: string; // Site ID
  path: string;
  sections: Section[];
  createdAt: string;
  updatedAt: string;
}

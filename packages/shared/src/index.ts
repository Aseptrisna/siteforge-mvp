// This file will contain shared types between the API, Admin, and Worker

// Example:
export type Site = {
  id: string;
  name: string;
  slug: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type User = {
  id: string;
  email: string;
  name?: string;
};

console.log("Shared types loaded.");

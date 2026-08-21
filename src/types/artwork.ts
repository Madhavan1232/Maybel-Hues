export type ArtworkCategory = "canvas" | "wall";

export interface Artwork {
  id: string;
  title: string;
  category: ArtworkCategory;
  categoryLabel: string;
  medium: string;
  description: string;
  image: string;
  tag: string;
  aspectRatio: "portrait" | "landscape" | "square" | "tall";
  featured?: boolean;
}

export interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

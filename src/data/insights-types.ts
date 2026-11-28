export interface Section {
  id: string;
  heading: string;
  body: string[];
  list?: string[];
}

export interface Article {
  slug: string;
  title: string;
  category: string;
  dateISO: string;
  dateLabel: string;
  readTime: string;
  excerpt: string;
  author: string;
  image: string;
  imageAlt: string;
  metaTitle: string;
  metaDescription: string;
  sections: Section[];
  takeaways: string[];
  related: string[];
}

// Visulator: a visual dictionary. Each subject is a list of concepts with a real photo (or an exact drawing), grouped into sections.
// Pictures are static files under public/visulator/<subject>/; only a student's marks go to the database.

export type Importance = 'high' | 'medium' | 'low';

// A photo from Wikimedia Commons, kept with the credit its licence asks for.
export type VisualPhoto = {
  kind: 'photo';
  file: string; // e.g. usb-a  → /visulator/hardware/usb-a.webp (and usb-a-s.webp for the small one)
  alt: string;
  caption?: string;
  credit: { author: string; licence: string; source: string };
  labels?: PhotoLabels; // numbered parts drawn over the photo
};

// [x %, y %, what it is] or [x %, y %, what it is, letter shown instead of the number]
export type PhotoMark = [number, number, string] | [number, number, string, string];
export type PhotoLabels = { ratio: number; marks: PhotoMark[] };

// A diagram drawn in the app (symbols, colour charts) where a photo cannot show the idea.
export type VisualDrawing = { kind: 'drawing'; drawing: string; alt: string; caption?: string };

export type VisualImage = VisualPhoto | VisualDrawing;

export type VisualItem = {
  id: string;
  section: string;
  title: string;
  importance: Importance;
  images: VisualImage[]; // first one is the main picture
  what: string;
  identify: string;
  use: string;
  facts: string[];
  remember?: string;
  similar?: string[]; // ids of concepts that look alike
  quiz?: false; // false: a reference chart (a table of ports, say) that the naming quiz leaves out
};

export type VisualSection = { slug: string; title: string; blurb: string; icon: string };

export type CompareSet = { slug: string; title: string; items: string[]; note: string };

export type VisualSubject = {
  slug: string;
  title: string;
  blurb: string;
  cover: string; // item id whose picture is the subject's cover
  sections: VisualSection[];
  items: VisualItem[];
  compare: CompareSet[];
};

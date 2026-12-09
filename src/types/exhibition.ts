export type ArtworkMediaType = 'image' | 'video' | 'audio' | 'text' | 'mixed';

export type ArtworkLayoutWeight = 'lead' | 'wide' | 'tall' | 'standard';

export type CategoryId =
  | 'making-and-spread-of-lies'
  | 'evidence-and-truth'
  | 'constructing-fictional-realities'
  | 'self-presentation-and-identity';

export interface CategoryWorkRef {
  title: string;
  artistId: string;
  artworkId: string;
}

export interface ExhibitionCategory {
  id: CategoryId;
  code: string;
  title: string;
  englishTitle: string;
  subtitle: string;
  description: string;
  paragraphs: string[];
  featuredWorks: CategoryWorkRef[];
  accentColor: string;
  softBg: string;
}

export interface ArtworkConnection {
  artistId: string;
  artworkId: string;
  relation: 'preceding' | 'subsequent';
  thesis: string;
}

export interface TextWorkContent {
  header: string;
  subheader?: string;
  body: string[];
  attribution?: string;
}

export interface AudioWorkProfile {
  durationSec: number;
  baseFreq: number;
  harmonics: number[];
  caption: string;
  transcript: string;
}

export interface VideoEmbed {
  platform: 'vimeo' | 'youtube';
  embedUrl: string;
  sourceUrl: string;
  label?: string;
  duration?: string;
}

export interface Artwork {
  id: string;
  artistId: string;
  categoryId: CategoryId;
  accessionNumber: string;
  title: string;
  year: string;
  medium: string;
  mediaType: ArtworkMediaType;
  layoutWeight: ArtworkLayoutWeight;
  src: string;
  posterSrc?: string;
  videoEmbed?: VideoEmbed;
  naturalWidth?: number;
  naturalHeight?: number;
  dimensionsOrDuration: string;
  description: string;
  provenance: string;
  textExcerpt?: TextWorkContent;
  audioProfile?: AudioWorkProfile;
  connectedArtworks: ArtworkConnection[];
}

export interface ArtistTransmissionLink {
  artistId: string;
  artworkId?: string;
  note: string;
}

export interface Artist {
  id: string;
  generation: number;
  categoryId: CategoryId;
  accessionCode: string;
  name: string;
  location: string;
  years: string;
  disciplines: string[];
  shortBio: string;
  curatorialStatement: string;
  portraitThumbnail: string;
  influencedBy: ArtistTransmissionLink[];
  influences: ArtistTransmissionLink[];
  artworks: Artwork[];
}

export interface NeuralNode {
  id: string;
  kind: 'theme' | 'category' | 'artwork';
  categoryId?: CategoryId;
  artistId?: string;
  artworkId?: string;
  title: string;
  subtitle: string;
  meta: string;
  mediaLabel?: string;
  excerpt?: string;
  thumbnail?: string;
  x: number;
  y: number;
}

export interface NeuralEdge {
  id: string;
  from: string;
  to: string;
  style: 'hub' | 'branch' | 'transmission' | 'cross';
  label: string;
  thesis: string;
  curveBias?: number;
  labelT?: number;
}

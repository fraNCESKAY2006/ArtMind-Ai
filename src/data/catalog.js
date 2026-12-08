// src/data/catalog.js

import { MUSEUM_DATABASE } from '../services/localMuseumDb.js';

export const FALLBACK_ART_IMAGE = MUSEUM_DATABASE[0].imageUrl;
export const RELIABLE_FALLBACK_IMG = FALLBACK_ART_IMAGE;

// Direct clean reference to the master database
export const INITIAL_ARTWORKS = MUSEUM_DATABASE;
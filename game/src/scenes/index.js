// The scene registry: every scene the tour can paint, looked up by id.

import { lighthouseCove } from './lighthouse-cove.js';
import { lanternMarket } from './lantern-market.js';
import { coralReef } from './coral-reef.js';
import { alpineVillage } from './alpine-village.js';
import { readingNook } from './reading-nook.js';

export const SCENES = [lighthouseCove, lanternMarket, coralReef, alpineVillage, readingNook];

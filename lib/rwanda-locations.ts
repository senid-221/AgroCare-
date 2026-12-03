import {
  getAllDistricts,
  getAllSectors,
  getAllCells,
  getAllVillages,
} from 'rwanda-geo';

type Location = {
  code: string;
  name: string;
  slug?: string;
  parentCode?: string;
};

type LocationLevel = 'district' | 'sector' | 'cell' | 'village';

const loaders: Record<LocationLevel, () => Location[]> = {
  district: () => getAllDistricts(),
  sector: () => getAllSectors(),
  cell: () => getAllCells(),
  village: () => getAllVillages(),
};

const cache = new Map<LocationLevel, Location[]>();

function readLevel(level: LocationLevel): Location[] {
  const cached = cache.get(level);
  if (cached) return cached;

  const items = loaders[level]();
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error(`Rwanda ${level} dataset could not be loaded.`);
  }

  const normalized = items.map((item) => ({
    code: item.code,
    name: item.name,
    slug: item.slug,
    parentCode: item.parentCode,
  }));

  cache.set(level, normalized);
  return normalized;
}

export function getRwandaLocations(level: LocationLevel, parent = ''): Location[] {
  const items = readLevel(level);

  if (level === 'district') return items;
  if (!parent) return [];

  return items.filter((item) => item.parentCode === parent);
}

import { getCategoryLabel } from '@api/map/constant';
import type { GetMapMarkers, mapData } from '@api/map/type';

import type { PinPlace } from './types';

export function toPinPlaces(markers: GetMapMarkers['response']['markers'], loadedPlaces: mapData[]): PinPlace[] {
  return markers.flatMap(({ id, mapTags, latitude, longitude }) => {
    const category = mapTags?.[0];
    if (id === undefined || !category || latitude == null || longitude == null) return [];

    const placeName = loadedPlaces.find((place) => place.id === id)?.placeName ?? `${getCategoryLabel(category)} 장소`;
    return [{ id, placeName, category, latitude, longitude }];
  });
}

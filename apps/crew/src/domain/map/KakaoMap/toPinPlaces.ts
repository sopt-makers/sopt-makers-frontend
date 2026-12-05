import type { GetMapMarkers } from '@api/map/type';

import type { PinPlace } from './types';

export function toPinPlaces(markers: GetMapMarkers['response']['markers']): PinPlace[] {
  return markers.flatMap(({ id, placeName, mapTags: [category], latitude, longitude }) =>
    category ? [{ id, placeName, category, latitude, longitude }] : [],
  );
}

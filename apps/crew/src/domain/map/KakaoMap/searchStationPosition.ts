import type { MapPosition } from './types';

const SUBWAY_STATION_CATEGORY_CODE = 'SW8';

// 카카오 장소 검색에서 키워드와 가장 일치하는 지하철역의 위치를 찾아요. 찾지 못하면 null이에요.
export function searchStationPosition(keyword: string): Promise<MapPosition | null> {
  return new Promise((resolve) => {
    const maps = window.kakao?.maps;
    if (!maps) {
      resolve(null);
      return;
    }

    new maps.services.Places().keywordSearch(
      keyword,
      ([station], status) => {
        if (status !== maps.services.Status.OK || !station) {
          resolve(null);
          return;
        }
        resolve(new maps.LatLng(Number(station.y), Number(station.x)));
      },
      { category_group_code: SUBWAY_STATION_CATEGORY_CODE },
    );
  });
}

import { loadKakaoMapsSdk } from '../KakaoMap/loadKakaoMapsSdk';

export interface PlaceSearchOption {
  id: string;
  name: string;
  roadAddress: string;
  kakaoLink: string;
}

export async function searchPlaces(keyword: string): Promise<PlaceSearchOption[]> {
  const maps = await loadKakaoMapsSdk();
  const places = new Promise<PlaceSearchOption[]>((resolve, reject) => {
    new maps.services.Places().keywordSearch(keyword, (results, status) => {
      if (status === maps.services.Status.OK) {
        resolve(
          results
            .filter((place) => place.road_address_name)
            .map((place) => ({
              id: `place-${place.id}`,
              name: place.place_name,
              roadAddress: place.road_address_name,
              kakaoLink: place.place_url,
            })),
        );
      } else if (status === maps.services.Status.ZERO_RESULT) resolve([]);
      else reject(new Error('장소 검색에 실패했어요.'));
    });
  });
  const addresses = new Promise<PlaceSearchOption[]>((resolve, reject) => {
    new maps.services.Geocoder().addressSearch(keyword, (results, status) => {
      if (status === maps.services.Status.OK) {
        resolve(
          results.flatMap((address) =>
            address.road_address
              ? [
                  {
                    id: `address-${address.road_address.address_name}`,
                    name: address.road_address.address_name,
                    roadAddress: address.road_address.address_name,
                    kakaoLink: '',
                  },
                ]
              : [],
          ),
        );
      } else if (status === maps.services.Status.ZERO_RESULT) resolve([]);
      else reject(new Error('주소 검색에 실패했어요.'));
    });
  });
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const responses = await Promise.race([
    Promise.allSettled([places, addresses]),
    new Promise<never>((_, reject) => {
      timeout = setTimeout(() => reject(new Error('검색 시간이 초과됐어요.')), 15_000);
    }),
  ]).finally(() => clearTimeout(timeout));
  const options = responses.flatMap((response) => (response.status === 'fulfilled' ? response.value : []));
  if (options.length === 0 && responses.some((response) => response.status === 'rejected')) {
    throw new Error('검색에 실패했어요. 다시 시도해 주세요.');
  }
  return options;
}

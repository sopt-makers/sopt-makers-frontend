import type { ServerCategory } from '@api/map/constant';

export interface PinPlace {
  id: number;
  placeName: string;
  category: ServerCategory;
  latitude: number;
  longitude: number;
}

export interface MapPosition {
  getLat(): number;
  getLng(): number;
}

export interface MapInstance {
  panTo(position: MapPosition): void;
  getLevel(): number;
  setLevel(level: number, options?: { anchor?: MapPosition; animate?: { duration: number } }): void;
}

// 카카오 장소 검색 결과는 좌표를 문자열로 내려줘요. (x: 경도, y: 위도)
interface KeywordSearchResult {
  x: string;
  y: string;
}

declare global {
  interface Window {
    kakao?: {
      maps: {
        load(callback: () => void): void;
        LatLng: new (latitude: number, longitude: number) => MapPosition;
        Map: new (container: HTMLElement, options: { center: MapPosition; level: number }) => MapInstance;
        CustomOverlay: new (options: {
          map: MapInstance;
          position: MapPosition;
          content: HTMLElement;
          clickable: boolean;
          yAnchor: number;
        }) => { setMap(map: MapInstance | null): void };
        event: {
          addListener(target: MapInstance, type: 'idle', handler: () => void): void;
          removeListener(target: MapInstance, type: 'idle', handler: () => void): void;
        };
        services: {
          Places: new () => {
            keywordSearch(
              keyword: string,
              callback: (results: KeywordSearchResult[], status: string) => void,
              options: { category_group_code: string },
            ): void;
          };
          Status: { OK: string };
        };
      };
    };
  }
}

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
export interface KeywordSearchResult {
  id: string;
  place_name: string;
  road_address_name: string;
  address_name: string;
  place_url: string;
  x: string;
  y: string;
}

export interface AddressSearchResult {
  address_name: string;
  road_address: { address_name: string } | null;
  x: string;
  y: string;
}

export interface KakaoMaps {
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
        options?: { category_group_code?: string; size?: number; page?: number },
      ): void;
    };
    Geocoder: new () => {
      addressSearch(address: string, callback: (results: AddressSearchResult[], status: string) => void): void;
    };
    Status: { OK: string; ZERO_RESULT: string; ERROR: string };
  };
}

declare global {
  interface Window {
    kakao?: { maps: KakaoMaps };
  }
}

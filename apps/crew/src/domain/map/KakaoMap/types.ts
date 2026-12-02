import type { ServerCategory } from '@api/map/constant';

export interface PinPlace {
  id: number;
  placeName: string;
  category: ServerCategory;
  latitude: number;
  longitude: number;
}

interface MapPosition {
  getLat(): number;
  getLng(): number;
}

export interface MapInstance {
  panTo(position: MapPosition): void;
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
      };
    };
  }
}

export interface MarkerPlace {
  id: number;
  placeName: string;
  latitude: number;
  longitude: number;
}

interface MapPosition {
  getLat(): number;
  getLng(): number;
}

export interface MapInstance {
  getCenter(): MapPosition;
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
        }) => { setMap(map: MapInstance | null): void };
      };
    };
  }
}

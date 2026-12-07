import type { KakaoMaps } from './types';

let sdkPromise: Promise<KakaoMaps> | null = null;

export function loadKakaoMapsSdk(): Promise<KakaoMaps> {
  if (typeof window === 'undefined') return Promise.reject(new Error('브라우저에서만 지도를 사용할 수 있어요.'));
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise<KakaoMaps>((resolve, reject) => {
    const appKey = process.env.NEXT_PUBLIC_KAKAO_MAP_APP_KEY;
    if (!appKey) {
      reject(new Error('카카오맵 JavaScript 키가 설정되지 않았어요.'));
      return;
    }

    const existing = document.getElementById('kakao-maps-sdk') as HTMLScriptElement | null;
    const script = existing ?? document.createElement('script');
    const timeout = window.setTimeout(() => fail(), 15_000);

    function cleanup() {
      window.clearTimeout(timeout);
      script.removeEventListener('load', initialize);
      script.removeEventListener('error', fail);
    }

    function fail() {
      cleanup();
      script.remove();
      reject(new Error('카카오맵을 불러오지 못했어요. 다시 시도해주세요.'));
    }

    function initialize() {
      const maps = window.kakao?.maps;
      if (!maps) {
        fail();
        return;
      }
      try {
        maps.load(() => {
          if (!maps.services) {
            fail();
            return;
          }
          cleanup();
          resolve(maps);
        });
      } catch {
        fail();
      }
    }

    if (window.kakao?.maps) {
      initialize();
      return;
    }
    script.addEventListener('load', initialize, { once: true });
    script.addEventListener('error', fail, { once: true });
    if (!existing) {
      script.id = 'kakao-maps-sdk';
      script.async = true;
      script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${appKey}&autoload=false&libraries=services`;
      document.head.appendChild(script);
    }
  }).catch((error: unknown) => {
    sdkPromise = null;
    throw error;
  });
  return sdkPromise;
}

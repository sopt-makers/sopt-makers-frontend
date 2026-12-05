import type { mapData } from '@api/map/type';

export const hasPlaceLink = (mapData: mapData) => Boolean(mapData.kakaoLink || mapData.naverLink);

export function formatStaySummary({ capacity, nights, totalPrice }: mapData) {
  return [
    capacity && `${capacity}명`,
    nights && `${nights}박`,
    totalPrice && `총 ${(totalPrice / 10_000).toLocaleString('ko-KR')}만 원`,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function ReviewItems({ mapData }: { mapData: mapData }) {
  if (mapData.mapTags?.includes('ACCOMMODATION')) {
    return (
      <>
        <dt>좋아요</dt>
        <dd>{mapData.goodPoint}</dd>
        <dt>아쉬워요</dt>
        <dd>{mapData.badPoint}</dd>
      </>
    );
  }

  return (
    <>
      <dt>{mapData.creatorName}</dt>
      <dd>{mapData.description}</dd>
    </>
  );
}

// @TODO: 서버 개발 완료되면 DTO에서 숙소 카테고리 값 확인하기 (장정훈)
export type ServerCategory = 'FOOD' | 'CAFE' | 'ETC' | 'ACCOMMODATION';

export const SERVER_CATEGORY_MAP: Record<string, ServerCategory> = {
  카페: 'CAFE',
  음식점: 'FOOD',
  기타: 'ETC',
  숙소: 'ACCOMMODATION',
};

export const getCategoryLabel = (category: ServerCategory) =>
  Object.keys(SERVER_CATEGORY_MAP).find((label) => SERVER_CATEGORY_MAP[label] === category) ?? '';

import type { FormType } from '@domain/map/Form/type';

import type { PostSoptMap } from './type';

const TAG_MAP: Record<string, PostSoptMap['request']['tags'][number]> = {
  카페: 'CAFE',
  음식점: 'FOOD',
  기타: 'ETC',
};

export const serializeSoptMapData = (formData: FormType): PostSoptMap['request'] => {
  const tagValue = TAG_MAP[formData.category?.value];
  const tags = tagValue ? [tagValue] : [];

  const naverLink = formData.links?.naverMapLink?.trim() || undefined;
  const kakaoLink = formData.links?.kakaoMapLink?.trim() || undefined;

  return {
    placeName: formData.name,
    // 임시: 서버가 주변역 대신 도로명주소를 받도록 바뀌어 등록, 수정 폼 개편 전까지 빈 값으로 보내요.
    // @TODO: 등록, 수정 폼에 장소 검색이 생기면 선택한 장소의 도로명주소로 바꾸기
    roadAddress: '',
    description: formData.description,
    tags,
    ...(naverLink ? { naverLink } : {}),
    ...(kakaoLink ? { kakaoLink } : {}),
  };
};

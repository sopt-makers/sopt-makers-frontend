import type { FormType } from '../Form/type';

export const MAP_CATEGORIES = [
  { value: 'ACCOMMODATION', label: '숙소' },
  { value: 'FOOD', label: '맛집' },
  { value: 'CAFE', label: '카페' },
  { value: 'ETC', label: '기타' },
] as const;

export type MapCategory = (typeof MAP_CATEGORIES)[number]['value'];

export interface RegisterFormValues {
  category: MapCategory;
  name: string;
  description: string;
  capacity: string;
  nights: string;
  totalPriceInManwon: string;
  goodPoint: string;
  badPoint: string;
  reservationLink: string;
  placeQuery: string;
  roadAddress: string;
  kakaoPlaceName: string;
  kakaoLink: string;
  detailAddress: string;
}

export const EMPTY_REGISTER_VALUES: RegisterFormValues = {
  category: 'ACCOMMODATION',
  name: '',
  description: '',
  capacity: '',
  nights: '',
  totalPriceInManwon: '',
  goodPoint: '',
  badPoint: '',
  reservationLink: '',
  placeQuery: '',
  roadAddress: '',
  kakaoPlaceName: '',
  kakaoLink: '',
  detailAddress: '',
};

export const toRegisterFormValues = (data: FormType): RegisterFormValues => ({
  ...EMPTY_REGISTER_VALUES,
  name: data.name,
  description: data.description,
  category: data.category.value === '음식점' ? 'FOOD' : data.category.value === '카페' ? 'CAFE' : 'ETC',
});

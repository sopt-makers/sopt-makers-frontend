import { getServerErrorMessage } from '@sopt/api';
import type { AxiosError } from 'axios';

const alertErrorMessage = (error: AxiosError) => {
  alert(getServerErrorMessage(error.response?.data) ?? '요청에 실패했습니다. 잠시 후 다시 시도해주세요.');
};

export default alertErrorMessage;

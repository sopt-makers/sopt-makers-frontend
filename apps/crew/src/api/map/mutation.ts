import type { RegisterFormValues } from '@domain/map/RegisterForm/values';
import { getServerErrorMessage } from '@sopt/api';
import { useToast } from '@sopt-makers/ui';
import type { InfiniteData } from '@tanstack/react-query';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { produce } from 'immer';

import { deleteMap, postSoptMap, putMapRecommendation, putSoptMap } from '.';
import MapQueryKey from './MapQueryKey';
import { serializeSoptMapData } from './serialize';
import type { GetMapList } from './type';
import { visitMapCache } from './util';

const getMapSaveErrorMessage = (error: unknown) => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const serverMessage = getServerErrorMessage(error.response?.data);
    // 통합 서버는 2xx에 success: false를 보낼 수 있어 상태 코드와 관계없이 서버 문구를 씁니다.
    const isRejectedBody = status === 400 || (status !== undefined && status < 300);
    if (isRejectedBody && serverMessage) return serverMessage;
    if (status === 401) return '로그인이 필요합니다. 다시 로그인해주세요.';
    if (status === 403) return '장소를 저장할 권한이 없습니다.';
    if (status === 404) return '장소를 찾을 수 없습니다.';
    if (status === 409) return '장소 정보가 변경되었습니다. 새로고침 후 다시 시도해주세요.';
  }
  return '장소를 저장하지 못했습니다. 잠시 후 다시 시도해주세요.';
};

export const usePostSoptMapMutation = () => {
  const queryClient = useQueryClient();
  const { open } = useToast();

  return useMutation({
    mutationFn: (formData: RegisterFormValues) => postSoptMap(serializeSoptMapData(formData)),
    onSuccess: () => {
      open({
        icon: 'success',
        content: '장소를 등록했습니다.',
      });
      queryClient.invalidateQueries({ queryKey: MapQueryKey.all() });
    },
    onError: (error) => {
      alert(getMapSaveErrorMessage(error));
    },
  });
};

export const usePutSoptMapMutation = (soptMapId: number) => {
  const queryClient = useQueryClient();
  const { open } = useToast();

  return useMutation({
    mutationFn: (formData: RegisterFormValues) => putSoptMap(serializeSoptMapData(formData), soptMapId),
    onSuccess: () => {
      open({
        icon: 'success',
        content: '장소를 수정했습니다.',
      });
      queryClient.invalidateQueries({ queryKey: MapQueryKey.all() });
    },
    onError: (error) => {
      alert(getMapSaveErrorMessage(error));
    },
  });
};

export const useDeleteMapMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mapId: number) => deleteMap(mapId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MapQueryKey.all() });
    },
  });
};

type MapCacheData = InfiniteData<GetMapList['response']> | GetMapList['response'];

export const useRecommendMapMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (mapId: number) => putMapRecommendation(mapId),

    onMutate: async (targetMapId) => {
      await queryClient.cancelQueries({
        queryKey: MapQueryKey.all(),
        predicate: ({ queryKey }) => !queryKey.includes('markers'),
      });

      const previousData = queryClient.getQueriesData({
        queryKey: MapQueryKey.all(),
      });

      queryClient.setQueriesData<MapCacheData>({ queryKey: MapQueryKey.all() }, (oldData) => {
        if (!oldData) return undefined;

        return produce(oldData, (draft) => {
          visitMapCache(draft, (soptMaps) => {
            const target = soptMaps.find((map) => map.id === targetMapId);
            if (target) {
              target.isRecommended = !target.isRecommended;
              target.recommendCount = (target.recommendCount ?? 0) + (target.isRecommended ? 1 : -1);
            }
          });
        });
      });

      return { previousData };
    },

    onError: (err, newTodo, context) => {
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
    },

    // UX 개선을 위해 onSettled 제거
  });
};

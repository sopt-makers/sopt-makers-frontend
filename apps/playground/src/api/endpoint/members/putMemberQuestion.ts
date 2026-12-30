import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import { createEndpoint } from '@/api/createEndpoint';

interface PutMemberQuestionRequest {
  questionId: number;
  content: string;
  isAnonymous: boolean;
}

export const putMemberQuestion = createEndpoint({
  request: ({ questionId, content, isAnonymous }: PutMemberQuestionRequest) => ({
    method: 'PUT',
    url: `api/v1/members/questions/${questionId}`,
    json: {
      content,
      isAnonymous,
    },
  }),
  serverResponseScheme: z.unknown(),
});

export const usePutMemberQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: PutMemberQuestionRequest) => putMemberQuestion.request(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['getMemberQuestions'] });
      queryClient.invalidateQueries({
        queryKey: ['getUnansweredQuestionCount'],
      });
    },
  });
};

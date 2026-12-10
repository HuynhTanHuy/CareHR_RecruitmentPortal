import { useMutation, useQuery } from '@tanstack/react-query'

import {
  getPublicCatalogs,
  getPublicJob,
  getPublicJobs,
  submitPublicApplication,
  type SubmitApplicationPayload,
} from '@/api/publicRecruitment'

export const publicRecruitmentKeys = {
  jobs: ['public-recruitment', 'jobs'] as const,
  catalogs: ['public-recruitment', 'catalogs'] as const,
  job: (batchPositionId: string) =>
    ['public-recruitment', 'job', batchPositionId] as const,
}

export function usePublicJobs() {
  return useQuery({
    queryKey: publicRecruitmentKeys.jobs,
    queryFn: getPublicJobs,
    retry: false,
  })
}

export function usePublicJob(batchPositionId: string) {
  return useQuery({
    queryKey: publicRecruitmentKeys.job(batchPositionId),
    queryFn: () => getPublicJob(batchPositionId),
    enabled: Boolean(batchPositionId),
    retry: false,
  })
}

export function usePublicCatalogs() {
  return useQuery({
    queryKey: publicRecruitmentKeys.catalogs,
    queryFn: getPublicCatalogs,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })
}

export function useSubmitPublicApplication() {
  return useMutation({
    mutationFn: (payload: SubmitApplicationPayload) =>
      submitPublicApplication(payload),
    retry: false,
  })
}

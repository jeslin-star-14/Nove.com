import { QueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,          // 2 minutes
      gcTime: 1000 * 60 * 10,             // 10 minutes
      retry: (failureCount, error) => {
        const axiosError = error as AxiosError
        // Don't retry on 4xx client errors
        if (axiosError?.response?.status && axiosError.response.status < 500) return false
        return failureCount < 2
      },
      refetchOnWindowFocus: false,
      refetchOnMount: true,
    },
    mutations: {
      retry: 0,
    },
  },
})
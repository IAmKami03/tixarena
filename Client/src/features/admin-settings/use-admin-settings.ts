import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminSettingsApi, type AdminSettingsPatch, type InviteAdminInput } from '@/features/admin-settings/api'

export function useAdminSettings() {
  return useQuery({ queryKey: ['admin', 'settings'], queryFn: () => adminSettingsApi.get(), select: res => res.data })
}

export function useUpdateAdminSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (patch: AdminSettingsPatch) => adminSettingsApi.update(patch),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] }),
  })
}

export function useUpdateAdminRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, adminRole }: { id: string; adminRole: 'owner' | 'admin' | 'support' }) => adminSettingsApi.updateAdminRole(id, adminRole),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] }),
  })
}

export function useInviteAdmin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: InviteAdminInput) => adminSettingsApi.inviteAdmin(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] }),
  })
}

export function useResendAdminInvite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminSettingsApi.resendInvite(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] }),
  })
}

export function useRevokeAdminInvite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminSettingsApi.revokeInvite(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] }),
  })
}

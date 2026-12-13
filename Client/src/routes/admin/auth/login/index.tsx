import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import ActionBtn from '@/components/ui/action-btn'
import { FormBox } from '@/components/ui/form-box'
import { authApi } from '@/features/auth/api'
import { primeCurrentUser } from '@/features/auth/use-auth'
import { loginSchema, type LoginSchemaType } from '@/lib/schema'

export default function AdminLogin() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  })

  const mutation = useMutation({
    mutationFn: (data: LoginSchemaType) => authApi.login({ email: data.email, password: data.password, context: 'admin' }),
    onSuccess: ({ data, message }) => {
      primeCurrentUser(queryClient, data)
      toast.success(message)
      navigate('/admin')
    },
    onError: (err: Error) => toast.error(err.message),
  })

  return (
    <>
      <h1 className="text-2xl font-bold text-foreground">Sign in</h1>
      <p className="mt-1 text-sm text-muted-foreground">Welcome back! Please sign in to access the administrator dashboard</p>

      <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="mt-6 flex flex-col gap-4">
        <FormBox
          label="Email"
          type="email"
          id="email"
          placeholder="eg you@email.com"
          register={register}
          errors={errors.email}
          name="email"
        />
        <FormBox
          label="Password"
          type="password"
          id="password"
          placeholder="enter password"
          register={register}
          errors={errors.password}
          name="password"
          isVisible={isPasswordVisible}
          setIsVisible={setIsPasswordVisible}
        />

        <ActionBtn
          text="Sign in"
          type="submit"
          loading={mutation.isPending}
          classname="w-full h-11 bg-brand-green text-white hover:bg-brand-green/90"
        />
      </form>
    </>
  )
}

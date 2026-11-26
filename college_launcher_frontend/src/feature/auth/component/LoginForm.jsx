"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "../schema/auth.schema";
import { useAuth } from "../hooks/useAuth";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";

export default function LoginForm() {
   const { login, isLoginLoading } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data) => {
    login(data);
  };

  return (
    <div className="max-w-md mx-auto mt-20">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          placeholder="Enter username"
          {...register("username")}
          error={errors.username?.message}
        />

        <Input
          type="password"
          placeholder="Enter password"
          {...register("password")}
          error={errors.password?.message}
        />

        <Button type="submit" title={isLoginLoading ? "Login..." : "login"} />
      </form>
    </div>
  );
}

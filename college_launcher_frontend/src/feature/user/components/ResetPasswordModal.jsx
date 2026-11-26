"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useResetPassword } from "../hooks/useUser";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import { RiCloseLine, RiLockPasswordLine } from "react-icons/ri";

const resetSchema = z
  .object({
    newPassword: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const ResetPasswordModal = ({ isOpen, userId, userName, onClose }) => {
  const mutation = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(resetSchema),
  });

  if (!isOpen) return null;

  const onSubmit = (data) => {
    mutation.mutate(
      { id: userId, newPassword: data.newPassword },
      {
        onSuccess: () => {
          reset();
          onClose();
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm">
      <Card className="w-full max-w-md p-0 overflow-hidden shadow-2xl border-none">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white">
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              Reset Password
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-1">
              Setting new password for{" "}
              <span className="font-semibold text-gray-700">{userName}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            type="button"
          >
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="p-6 bg-gray-50/30 space-y-4"
        >
          <Input
            label="New Password"
            type="password"
            placeholder="Min. 6 characters"
            icon={RiLockPasswordLine}
            error={errors.newPassword?.message}
            {...register("newPassword")}
          />
          <Input
            label="Confirm Password"
            type="password"
            placeholder="Repeat password"
            icon={RiLockPasswordLine}
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                reset();
                onClose();
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={mutation.isPending}
              className="flex-1"
            >
              Reset Password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default ResetPasswordModal;

"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/services/axios";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";
import Select from "@/shared/components/ui/Select";
import { RiDeleteBinLine, RiAddLine, RiArrowLeftLine, RiSaveLine, RiRobotLine } from "react-icons/ri";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  triggerEvent: z.string().min(1, "Trigger event is required"),
  conditions: z.array(
    z.object({
      field: z.string().min(1, "Field is required"),
      operator: z.string().min(1, "Operator is required"),
      value: z.any(),
    })
  ),
  actions: z.array(
    z.object({
      type: z.string().min(1, "Action type is required"),
      payload: z.string().min(1, "Payload is required"),
    })
  ).min(1, "At least one action is required"),
  isActive: z.boolean().default(true),
});

const createAutomation = async (data) => {
  const { data: response } = await api.post("/super-admin/automations", data);
  return response;
};

export default function AutomationBuilder() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      triggerEvent: "lead.created",
      conditions: [],
      actions: [{ type: "send_email", payload: "{}" }],
      isActive: true,
    },
  });

  const { fields: conditionFields, append: addCondition, remove: removeCondition } = useFieldArray({
    control,
    name: "conditions",
  });

  const { fields: actionFields, append: addAction, remove: removeAction } = useFieldArray({
    control,
    name: "actions",
  });

  const mutation = useMutation({
    mutationFn: createAutomation,
    onSuccess: () => {
      queryClient.invalidateQueries(["automations"]);
      router.push("/dashboard/automations");
    },
  });

  const onSubmit = (data) => {
    // Parse payload string to JSON
    const payloadData = {
      ...data,
      actions: data.actions.map(a => {
        try {
          return { ...a, payload: JSON.parse(a.payload) };
        } catch(e) {
          return { ...a, payload: { template: a.payload } };
        }
      })
    };
    mutation.mutate(payloadData);
  };

  return (
    <div className="max-w-4xl space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2.5 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-all shadow-sm"
        >
          <RiArrowLeftLine className="text-xl text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            <RiRobotLine className="text-primary-600" /> Build Automation Rule
          </h1>
          <p className="text-sm text-gray-500 font-medium">Create a new event-driven workflow.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card className="p-6 space-y-4">
          <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-3">1. Trigger</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Rule Name"
              placeholder="e.g. Welcome Email to New B.Tech Leads"
              {...register("name")}
              error={errors.name?.message}
            />
            <Select
              label="When this event occurs"
              {...register("triggerEvent")}
              error={errors.triggerEvent?.message}
              options={[
                { value: "lead.created", label: "Lead Created" },
                { value: "lead.status_updated", label: "Lead Status Updated" },
                { value: "lead.score_increased", label: "Lead Score Increased" },
                { value: "application.submitted", label: "Application Submitted" },
              ]}
            />
          </div>
          <Input
            label="Description"
            placeholder="What does this rule do?"
            {...register("description")}
          />
        </Card>

        <Card className="p-6 space-y-4 bg-gray-50/50">
          <div className="flex justify-between items-center border-b border-gray-200 pb-3">
            <h3 className="font-bold text-gray-900">2. Conditions (Optional)</h3>
            <Button type="button" variant="outline" size="sm" onClick={() => addCondition({ field: "status", operator: "equals", value: "new" })}>
              <RiAddLine /> Add Condition
            </Button>
          </div>
          
          {conditionFields.length === 0 && (
            <p className="text-sm text-gray-500 italic">This rule will run every time the trigger occurs, without any conditions.</p>
          )}

          {conditionFields.map((field, index) => (
            <div key={field.id} className="flex items-end gap-3 bg-white p-4 rounded-xl border border-gray-200">
              <div className="flex-1">
                <Input label="Field" {...register(`conditions.${index}.field`)} placeholder="e.g. status, courseInterest, leadScore" />
              </div>
              <div className="flex-1">
                <Select
                  label="Operator"
                  {...register(`conditions.${index}.operator`)}
                  options={[
                    { value: "equals", label: "Equals" },
                    { value: "not_equals", label: "Not Equals" },
                    { value: "greater_than", label: "Greater Than" },
                    { value: "less_than", label: "Less Than" },
                    { value: "contains", label: "Contains" },
                  ]}
                />
              </div>
              <div className="flex-1">
                <Input label="Value" {...register(`conditions.${index}.value`)} placeholder="Value to match" />
              </div>
              <button
                type="button"
                onClick={() => removeCondition(index)}
                className="p-3 text-red-500 hover:bg-red-50 rounded-lg mb-1"
              >
                <RiDeleteBinLine />
              </button>
            </div>
          ))}
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="font-bold text-gray-900">3. Actions</h3>
            <Button type="button" variant="outline" size="sm" onClick={() => addAction({ type: "send_email", payload: "{}" })}>
              <RiAddLine /> Add Action
            </Button>
          </div>

          {actionFields.map((field, index) => (
            <div key={field.id} className="flex gap-4 bg-primary-50/30 p-4 rounded-xl border border-primary-100">
              <div className="flex-1 space-y-4">
                <Select
                  label="Action Type"
                  {...register(`actions.${index}.type`)}
                  options={[
                    { value: "send_email", label: "Send Email" },
                    { value: "send_sms", label: "Send SMS" },
                    { value: "send_whatsapp", label: "Send WhatsApp" },
                    { value: "assign_counselor", label: "Assign to Counselor" },
                    { value: "create_task", label: "Create Task" },
                  ]}
                />
                <Input 
                  label="Payload (JSON String)" 
                  {...register(`actions.${index}.payload`)} 
                  placeholder='{"template": "welcome_email", "subject": "Welcome!"}' 
                />
                {errors.actions?.[index]?.payload && (
                  <p className="text-red-500 text-xs">{errors.actions[index].payload.message}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeAction(index)}
                className="p-3 text-red-500 hover:bg-red-50 rounded-lg h-fit mt-7"
              >
                <RiDeleteBinLine />
              </button>
            </div>
          ))}
          {errors.actions && <p className="text-red-500 text-sm mt-2">{errors.actions.message}</p>}
        </Card>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting} className="gap-2">
            <RiSaveLine /> Save Rule
          </Button>
        </div>
      </form>
    </div>
  );
}

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepItem {
  id: number;
  title: string;
  icon: React.ElementType;
}

interface StepperProps {
  currentStep: number;
  steps: StepItem[];
  onStepClick?: (stepId: number) => void;
}

export default function Stepper({ currentStep, steps, onStepClick }: StepperProps) {
  const currentStepData = steps.find((s) => s.id === currentStep) || steps[0];
  const progressPercentage = Math.round(((currentStep - 1) / (steps.length - 1)) * 100);

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs mb-6">
      {/* Top Header: Step Indicator, Title & Progress Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-pink-50 dark:bg-pink-950/40 text-[#ca428b] flex items-center justify-center font-black text-sm border border-pink-100 dark:border-pink-900/40 shrink-0">
            {currentStep}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#ca428b]">
                Step {currentStep} of {steps.length}
              </span>
              <span className="text-xs text-gray-300">•</span>
              <span className="text-xs text-gray-500 font-medium">
                {progressPercentage}% Completed
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white tracking-tight">
              {currentStepData.title}
            </h2>
          </div>
        </div>

        {/* Progress Bar with Percentage */}
        <div className="w-full sm:w-48 flex flex-col gap-1.5 justify-center">
          <div className="flex justify-between items-center text-[11px] font-semibold text-gray-500">
            <span>Progress</span>
            <span className="text-[#ca428b] font-bold">{progressPercentage}%</span>
          </div>
          <div className="w-full h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#ca428b] transition-all duration-300 ease-out rounded-full"
              style={{ width: `${Math.max(progressPercentage, 5)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Horizontal Steps Bar (Desktop / Tablet) */}
      <div className="hidden md:grid grid-cols-7 gap-1 pt-5">
        {steps.map((step) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const isClickable = Boolean(onStepClick && step.id < currentStep);

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => isClickable && onStepClick?.(step.id)}
              disabled={!isClickable}
              className={cn(
                "flex flex-col items-center text-center p-2 rounded-xl transition-all duration-200 relative group",
                isClickable && "hover:bg-pink-50/50 cursor-pointer",
                !isClickable && "cursor-default"
              )}
            >
              {/* Step Icon / Number Indicator */}
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200 mb-2 shrink-0 border",
                  isCompleted &&
                    "bg-emerald-500 border-emerald-500 text-white shadow-xs group-hover:scale-105",
                  isCurrent &&
                    "bg-[#ca428b] border-[#ca428b] text-white shadow-sm shadow-pink-500/25 scale-105",
                  !isCompleted &&
                    !isCurrent &&
                    "bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-400"
                )}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4 stroke-[2.5]" />
                ) : (
                  <span>{step.id}</span>
                )}
              </div>

              {/* Step Title - ALWAYS VISIBLE */}
              <span
                className={cn(
                  "text-[11px] leading-tight font-semibold line-clamp-2 transition-colors",
                  isCurrent && "text-[#ca428b] font-bold",
                  isCompleted && "text-gray-700 dark:text-gray-300",
                  !isCurrent && !isCompleted && "text-gray-400"
                )}
              >
                {step.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Mobile Step List (Horizontal Pills on small screens) */}
      <div className="md:hidden flex items-center gap-1.5 overflow-x-auto py-3 scrollbar-none">
        {steps.map((step) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const isClickable = Boolean(onStepClick && step.id < currentStep);

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => isClickable && onStepClick?.(step.id)}
              disabled={!isClickable}
              className={cn(
                "shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors",
                isCurrent &&
                  "bg-pink-50 border-[#ca428b] text-[#ca428b] font-bold shadow-2xs",
                isCompleted &&
                  "bg-emerald-50 border-emerald-200 text-emerald-700",
                !isCurrent &&
                  !isCompleted &&
                  "bg-gray-50 border-gray-200 text-gray-400"
              )}
            >
              <span
                className={cn(
                  "w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                  isCompleted && "bg-emerald-500 text-white",
                  isCurrent && "bg-[#ca428b] text-white",
                  !isCompleted && !isCurrent && "bg-gray-200 text-gray-500"
                )}
              >
                {isCompleted ? "✓" : step.id}
              </span>
              <span>{step.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

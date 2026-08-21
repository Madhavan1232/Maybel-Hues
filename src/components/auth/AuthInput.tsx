import React, { forwardRef } from "react";

export interface AuthInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  rightElement?: React.ReactNode;
}

const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  ({ label, id, error, rightElement, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        <div className="flex justify-between items-center">
          <label
            htmlFor={id}
            className="text-xs font-semibold tracking-wide text-[#1E1C13]"
          >
            {label}
          </label>
          {rightElement}
        </div>

        <input
          id={id}
          ref={ref}
          className={`w-full px-3.5 py-2.5 rounded-lg text-sm text-[#1E1C13] bg-[#F6F1EC] border ${
            error ? "border-red-600" : "border-[#C0B6A8]"
          } placeholder-[#1E1C13]/40 focus:outline-none focus:border-[#0A414B] focus:ring-2 focus:ring-[#0A414B]/15 transition-all ${className}`}
          {...props}
        />

        {error && <p className="text-[11px] text-red-600 font-medium">{error}</p>}
      </div>
    );
  }
);

AuthInput.displayName = "AuthInput";

export default AuthInput;

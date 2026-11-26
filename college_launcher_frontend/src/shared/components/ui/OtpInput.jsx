"use client";

import React, { useRef } from "react";

export default function OtpInput({ value = "", onChange, length = 6 }) {
  const inputs = useRef([]);
  const otpArray = value.split("").concat(Array(length).fill("")).slice(0, length);

  const handleChange = (e, index) => {
    const val = e.target.value;
    if (isNaN(val)) return;

    const newOtp = [...otpArray];
    newOtp[index] = val.substring(val.length - 1);
    const newOtpStr = newOtp.join("");
    onChange(newOtpStr);

    if (val && index < length - 1) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otpArray[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    const data = e.clipboardData.getData("text").slice(0, length);
    if (!/^\d+$/.test(data)) return;
    onChange(data);
    if (inputs.current[data.length - 1]) {
      inputs.current[data.length - 1].focus();
    }
  };

  return (
    <div className="flex justify-between gap-2" onPaste={handlePaste}>
      {otpArray.map((digit, index) => (
        <input
          key={index}
          ref={(el) => (inputs.current[index] = el)}
          type="text"
          maxLength="1"
          inputMode="numeric"
          className="w-full h-12 bg-white border border-gray-300 text-gray-900 text-center text-xl font-bold rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm"
          value={digit}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}

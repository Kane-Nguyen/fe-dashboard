"use client";

export const CheckboxFilter = ({ label, checked, onChange }) => {
  return (
    <label className="flex items-center gap-1 text-black">
      <input
        className="accent-black w-4 h-4 cursor-pointer"
        type="checkbox"
        checked={checked}
        onChange={onChange}
      />
      {label}
    </label>
  );
};

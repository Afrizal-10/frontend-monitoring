"use client";

import {useEffect, useLayoutEffect, useState} from "react";
import {X} from "lucide-react";

import type {UserProfile} from "@/app/dashboard/profile/page";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface EditProfileModalProps {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onUpdated: () => void;
}

interface UpdateProfileResult {
  success: boolean;
  message: string;
}

async function updateProfile(
  name: string,
  email: string,
): Promise<UpdateProfileResult> {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/auth/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({name, email}),
  });

  const result = await res.json();

  return {success: res.ok, message: result.message};
}

/** Use the Escape key to close the modal, matching standard dialog behavior. */
function useCloseOnEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);
}

function TextField({
  label,
  type = "text",
  value,
  onChange,
  disabled,
}: {
  label: string;
  type?: string;
  value: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        disabled={disabled}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        className={`w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 ${
          disabled ? "bg-slate-100 text-slate-500" : ""
        }`}
      />
    </div>
  );
}

export default function EditProfileModal({
  open,
  user,
  onClose,
  onUpdated,
}: EditProfileModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useCloseOnEscape(open, onClose);

  useLayoutEffect(() => {
    if (!open) return;

    setName(user.name);
    setEmail(user.email);
    setError(null);
  }, [open, user.name, user.email]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setIsSaving(true);
    setError(null);

    const result = await updateProfile(name, email);

    if (!result.success) {
      setError(result.message);
      setIsSaving(false);
      return;
    }

    setIsSaving(false);
    onUpdated();
  }

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg animate-in fade-in zoom-in-95 rounded-xl bg-white shadow-xl duration-150"
      >
        <div className="flex items-center justify-between px-6 py-4">
          <h2 className="text-xl font-semibold text-slate-900">Edit Profile</h2>

          <button
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 pb-6">
          <TextField label="Employee ID" value={user.employeeId} disabled />
          <TextField label="Name" value={name} onChange={setName} />
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
          />

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-5 py-2 text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-slate-900 px-5 py-2 text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

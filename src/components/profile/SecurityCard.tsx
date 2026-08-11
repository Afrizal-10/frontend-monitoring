"use client";

import {useState} from "react";
import {Eye, EyeOff, KeyRound, Lock, ShieldCheck} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const MIN_PASSWORD_LENGTH = 8;

const INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 px-4 py-2 pr-10 outline-none transition focus:border-blue-600";

interface ChangePasswordResult {
  success: boolean;
  message: string;
}

function validatePasswords(
  newPassword: string,
  confirmPassword: string,
): string | null {
  if (!newPassword || !confirmPassword) {
    return "Semua field wajib diisi";
  }

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return `Password minimal ${MIN_PASSWORD_LENGTH} karakter`;
  }

  if (newPassword !== confirmPassword) {
    return "Konfirmasi password tidak sama";
  }

  return null;
}

async function changePassword(
  newPassword: string,
  confirmPassword: string,
): Promise<ChangePasswordResult> {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/auth/change-password`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({newPassword, confirmPassword}),
  });

  const result = await res.json();

  return {success: res.ok, message: result.message};
}

function PasswordField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <div className="relative">
        <input
          type={isVisible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={INPUT_CLASS}
        />

        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export default function SecurityCard() {
  const [isEditing, setIsEditing] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function resetForm() {
    setIsEditing(false);
    setNewPassword("");
    setConfirmPassword("");
    setError(null);
  }

  async function handleSave() {
    const validationError = validatePasswords(newPassword, confirmPassword);

    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSaving(true);
    setError(null);

    const result = await changePassword(newPassword, confirmPassword);

    if (!result.success) {
      setError(result.message);
      setIsSaving(false);
      return;
    }

    resetForm();
    setIsSaving(false);
  }

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Security</h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account security.
        </p>
      </div>

      <div className="space-y-4">
        <div className="rounded-lg bg-slate-50 p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-1 items-start gap-4">
              <div className="rounded-lg bg-blue-100 p-3">
                <Lock size={20} className="text-blue-700" />
              </div>

              <div className="flex-1">
                <p className="text-sm text-slate-500">Password</p>

                {!isEditing ? (
                  <p className="mt-1 font-semibold tracking-widest text-slate-900">
                    ••••••••••••
                  </p>
                ) : (
                  <div className="mt-4 space-y-4">
                    <PasswordField
                      label="New Password"
                      value={newPassword}
                      onChange={setNewPassword}
                      placeholder="Enter new password"
                    />

                    <PasswordField
                      label="Confirm Password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      placeholder="Confirm new password"
                    />

                    {error && (
                      <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {error}
                      </div>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={resetForm}
                        className="rounded-lg px-4 py-2 text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={handleSave}
                        disabled={isSaving}
                        className="rounded-lg bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-60"
                      >
                        {isSaving ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Edit
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-green-100 p-3">
              <ShieldCheck size={20} className="text-green-700" />
            </div>

            <div>
              <p className="text-sm text-slate-500">Account Protection</p>
              <p className="font-semibold text-green-700">Protected</p>
            </div>
          </div>

          <KeyRound size={22} className="text-slate-400" />
        </div>
      </div>
    </div>
  );
}

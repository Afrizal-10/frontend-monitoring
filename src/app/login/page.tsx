"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {FiLock, FiMail} from "react-icons/fi";
import {IoEyeOffOutline, IoEyeOutline} from "react-icons/io5";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Email wajib diisi.");
      return;
    }

    if (!password.trim()) {
      setError("Password wajib diisi.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login gagal");
        return;
      }

      // simpan token
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      router.push("/dashboard");
    } catch {
      setError("Tidak dapat terhubung ke server");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA] px-4 py-10 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-[0_10px_40px_rgba(15,23,42,0.08)] sm:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-6 flex justify-center">
            <Image
              src="/image/pln_icon_plus.png"
              alt="PLN ICON PLUS"
              width={100}
              height={50}
              className="object-contain"
              priority
            />
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Monitoring Data Center
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Silakan login untuk melanjutkan
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <Input
            id="email"
            label="Email"
            type="email"
            placeholder="nama@company.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            icon={<FiMail size={18} />}
            error={error ? error : ""}
          />

          <Input
            id="password"
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="Masukkan password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            icon={<FiLock size={18} />}
            error={error ? error : ""}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="text-slate-500 transition hover:text-slate-700"
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
              >
                {showPassword ? (
                  <IoEyeOffOutline size={18} />
                ) : (
                  <IoEyeOutline size={18} />
                )}
              </button>
            }
          />

          <Button type="submit" fullWidth isLoading={isLoading}>
            {isLoading ? "Memproses..." : "Login"}
          </Button>
        </form>
      </Card>
    </main>
  );
}

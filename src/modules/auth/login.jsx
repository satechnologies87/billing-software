import { useState } from "react";
import { replace, useNavigate } from "react-router-dom";
import { loginUser } from "../../services/authService";

function Login() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            await loginUser({
                username,
                password,
            });

            navigate("/app/home", {replace:true});
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                    "Invalid username or password"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-slate-50 font-sans">
            {/* Brand panel (same dark navy as the dashboard sidebar) */}
            <aside className="hidden lg:flex lg:w-[45%] flex-col justify-between bg-[#0b1120] p-12 text-white">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500 text-lg font-bold text-[#0b1120]">
                        B
                    </div>
                    <span className="text-xl font-semibold">My Billing App</span>
                </div>

                <div className="max-w-md">
                    <h1 className="text-4xl font-bold leading-tight">
                        Invoices, stock and accounts in one place.
                    </h1>
                    <p className="mt-4 text-base leading-relaxed text-slate-400">
                        Track sales, purchases, receivables and low stock
                        without switching between tools.
                    </p>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-400">
                    <svg
                        className="h-5 w-5 text-emerald-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="m9 12 2 2 4-4" />
                    </svg>
                    Your data is encrypted and secure
                </div>
            </aside>

            {/* Form panel */}
            <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
                <div className="w-full max-w-md">
                    {/* Mobile brand */}
                    <div className="mb-8 flex items-center gap-3 lg:hidden">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500 font-bold text-[#0b1120]">
                            B
                        </div>
                        <span className="text-lg font-semibold text-slate-900">
                            My Billing App
                        </span>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
                        <h2 className="text-3xl font-bold text-slate-900">
                            Welcome back
                        </h2>
                        <p className="mt-2 text-slate-500">
                            Log in to your billing account
                        </p>

                        <form onSubmit={handleLogin} className="mt-8 space-y-5">
                            <div>
                                <label
                                    htmlFor="username"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Username
                                </label>
                                <input
                                    id="username"
                                    type="text"
                                    autoComplete="username"
                                    placeholder="Enter your username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="current-password"
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 pr-16 text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((s) => !s)}
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                        className="absolute inset-y-0 right-0 flex items-center rounded-r-lg px-4 text-sm font-medium text-slate-500 hover:text-indigo-600 focus:outline-none focus-visible:text-indigo-600"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div
                                    role="alert"
                                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                >
                                    <svg
                                        className="mt-0.5 h-4 w-4 shrink-0"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <circle cx="12" cy="12" r="10" />
                                        <path d="M12 8v4M12 16h.01" />
                                    </svg>
                                    <span>{error}</span>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {loading && (
                                    <svg
                                        className="h-5 w-5 animate-spin"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        />
                                        <path
                                            className="opacity-90"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
                                        />
                                    </svg>
                                )}
                                {loading ? "Logging in..." : "Log in"}
                            </button>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default Login;
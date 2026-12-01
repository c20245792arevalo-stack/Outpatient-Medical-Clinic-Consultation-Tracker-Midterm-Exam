import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, Loader2, Stethoscope } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface RegisterForm {
    [key: string]: string;
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}

export default function Register(): React.ReactElement {
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm<RegisterForm>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Create account" />

            <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 px-6 py-10 text-zinc-100 sm:px-10">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(16,185,129,0.08),_transparent_42%)]" />

                <section className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-800/80 bg-zinc-950/90 p-6 shadow-2xl shadow-black/30 sm:p-8">
                    <header className="mb-8">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="flex size-11 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400 shadow-lg shadow-emerald-950/20">
                                <Stethoscope className="size-6" aria-hidden="true" />
                            </div>
                            <div>
                                <p className="text-base font-semibold tracking-tight text-white">Outpatient Medical Consultation Tracker</p>
                                <p className="text-xs text-zinc-500">Clinical operations portal</p>
                            </div>
                        </div>

                        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Create an account</h1>
                        <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-400">
                            Register to access patient records, appointments, and clinic tools
                        </p>
                    </header>

                    <form className="space-y-5" onSubmit={submit}>
                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-zinc-300">Name</Label>
                            <Input
                                id="name"
                                type="text"
                                required
                                autoFocus
                                tabIndex={1}
                                autoComplete="name"
                                value={data.name}
                                onChange={(event) => setData('name', event.target.value)}
                                disabled={processing}
                                placeholder="Full name"
                                className="h-12 border-zinc-800 bg-zinc-900/80 text-zinc-100 placeholder:text-zinc-600 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-zinc-300">Email address</Label>
                            <Input
                                id="email"
                                type="email"
                                required
                                tabIndex={2}
                                autoComplete="email"
                                value={data.email}
                                onChange={(event) => setData('email', event.target.value)}
                                disabled={processing}
                                placeholder="doctor@clinic.com"
                                className="h-12 border-zinc-800 bg-zinc-900/80 text-zinc-100 placeholder:text-zinc-600 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-zinc-300">Password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    tabIndex={3}
                                    autoComplete="new-password"
                                    value={data.password}
                                    onChange={(event) => setData('password', event.target.value)}
                                    disabled={processing}
                                    placeholder="Create a password"
                                    className="h-12 pr-12 border-zinc-800 bg-zinc-900/80 text-zinc-100 placeholder:text-zinc-600 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((visible) => !visible)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    aria-pressed={showPassword}
                                    disabled={processing}
                                    className="absolute right-0 top-0 flex size-12 items-center justify-center rounded-r-md text-zinc-500 transition-colors hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500/40"
                                >
                                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </button>
                            </div>
                            <InputError message={errors.password} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password_confirmation" className="text-zinc-300">Confirm password</Label>
                            <div className="relative">
                                <Input
                                    id="password_confirmation"
                                    type={showPasswordConfirmation ? 'text' : 'password'}
                                    required
                                    tabIndex={4}
                                    autoComplete="new-password"
                                    value={data.password_confirmation}
                                    onChange={(event) => setData('password_confirmation', event.target.value)}
                                    disabled={processing}
                                    placeholder="Confirm password"
                                    className="h-12 pr-12 border-zinc-800 bg-zinc-900/80 text-zinc-100 placeholder:text-zinc-600 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasswordConfirmation((visible) => !visible)}
                                    aria-label={showPasswordConfirmation ? 'Hide password confirmation' : 'Show password confirmation'}
                                    aria-pressed={showPasswordConfirmation}
                                    disabled={processing}
                                    className="absolute right-0 top-0 flex size-12 items-center justify-center rounded-r-md text-zinc-500 transition-colors hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500/40"
                                >
                                    {showPasswordConfirmation ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </button>
                            </div>
                            <InputError message={errors.password_confirmation} />
                        </div>

                        <Button
                            type="submit"
                            tabIndex={5}
                            disabled={processing}
                            className="h-12 w-full bg-emerald-500 font-semibold text-zinc-950 shadow-lg shadow-emerald-950/30 hover:bg-emerald-400 focus-visible:ring-emerald-400"
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                                    Creating account...
                                </>
                            ) : (
                                'Create account'
                            )}
                        </Button>
                    </form>

                    <p className="mt-7 text-center text-sm text-zinc-500">
                        Already have an account?{' '}
                        <Link
                            href={route('login')}
                            tabIndex={6}
                            className="font-medium text-emerald-400 transition-colors hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
                        >
                            Log in
                        </Link>
                    </p>
                </section>
            </main>
        </>
    );
}

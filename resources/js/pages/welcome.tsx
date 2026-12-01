import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, CalendarDays, CreditCard, HeartPulse, Pill } from 'lucide-react';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

interface WelcomeProps {
    canRegister?: boolean;
}

export default function Welcome({ canRegister = true }: WelcomeProps): React.ReactElement {
    const { auth } = usePage<SharedData>().props;

    const modules = [
        {
            icon: CalendarDays,
            title: 'Appointments & Doctors',
            description: 'Schedule consultations and manage physician availability with one clear clinical workflow.',
        },
        {
            icon: Pill,
            title: 'Patient & Prescription Records',
            description: 'Track patient histories and medication instructions with accurate, accessible records.',
        },
        {
            icon: CreditCard,
            title: 'Billing & Payments',
            description: 'Monitor consultation bills and payment status for paid, pending, or cancelled transactions.',
        },
    ];

    return (
        <>
            <Head title="Outpatient Clinic Tracker" />

            <main className="min-h-screen bg-zinc-950 text-zinc-100">
                <header className="border-b border-zinc-800/80 bg-zinc-950/95">
                    <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
                        <Link href="/" className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">
                                <AppLogoIcon className="size-7" />
                            </div>
                            <span className="font-semibold tracking-tight text-white">Outpatient Medical Consultation Tracker</span>
                        </Link>

                        <div className="flex items-center gap-2">
                            {auth.user ? (
                                <Button asChild className="bg-emerald-500 text-zinc-950 hover:bg-emerald-400">
                                    <Link href={route('dashboard')}>Dashboard</Link>
                                </Button>
                            ) : (
                                <>
                                    <Button asChild variant="ghost" className="text-zinc-300 hover:bg-zinc-900 hover:text-white">
                                        <Link href={route('login')}>Log in</Link>
                                    </Button>
                                    {canRegister && (
                                        <Button asChild className="bg-emerald-500 text-zinc-950 hover:bg-emerald-400">
                                            <Link href={route('register')}>Register</Link>
                                        </Button>
                                    )}
                                </>
                            )}
                        </div>
                    </nav>
                </header>

                <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_0.95fr] lg:py-20">
                    <div>
                        <Badge className="mb-6 border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-emerald-300 hover:bg-emerald-400/10">
                            <Activity className="mr-1.5 size-3.5" />
                            Outpatient Care &amp; Consultation Management
                        </Badge>

                        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                            Clinical care, organized from <span className="text-emerald-400">consultation to billing.</span>
                        </h1>
                        <p className="mt-6 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">
                            Manage appointments, patients, doctors, prescriptions, and payments from one secure outpatient workspace.
                        </p>
                    </div>

                    <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 p-2 shadow-2xl shadow-black/30">
                        {/* Both clinic-consultation assets must remain below 1MB each; the optimized targets are approximately 200KB–400KB. */}
                        <picture className="block aspect-[4/3] overflow-hidden rounded-2xl">
                            <source srcSet="/images/clinic-consultation.avif" type="image/avif" />
                            <source srcSet="/images/clinic-consultation.webp" type="image/webp" />
                            <img
                                src="/images/clinic-consultation.avif"
                                alt="Doctor consulting with a patient in a modern outpatient clinic"
                                loading="eager"
                                className="h-full w-full object-cover object-center"
                                onError={(event) => {
                                    event.currentTarget.onerror = null;
                                    event.currentTarget.src = '/images/clinic-consultation.webp';
                                }}
                            />
                        </picture>
                        <div className="pointer-events-none absolute inset-2 rounded-2xl bg-gradient-to-t from-zinc-950/35 via-transparent to-transparent ring-1 ring-inset ring-white/5" />
                        <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-white/10 bg-zinc-950/85 p-4 backdrop-blur-md">
                            <div className="flex items-center gap-3">
                                <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-400">
                                    <HeartPulse className="size-5" />
                                </div>
                                <div><p className="text-sm font-semibold text-white">Connected clinical workflow</p><p className="mt-0.5 text-xs text-zinc-400">Appointments, records, prescriptions &amp; billing</p></div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="border-t border-zinc-800/80 bg-zinc-900/30">
                    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-16">
                        <div className="mb-8">
                            <Badge variant="outline" className="border-zinc-700 text-zinc-400">Core modules</Badge>
                            <h2 className="mt-4 text-2xl font-semibold text-white sm:text-3xl">Everything your outpatient clinic needs</h2>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            {modules.map((module) => {
                                const Icon = module.icon;
                                return (
                                    <Card key={module.title} className="border-zinc-800 bg-zinc-950 text-zinc-100">
                                        <CardHeader>
                                            <div className="mb-4 flex size-11 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">
                                                <Icon className="size-5" />
                                            </div>
                                            <CardTitle className="text-lg text-white">{module.title}</CardTitle>
                                            <CardDescription className="leading-6 text-zinc-400">{module.description}</CardDescription>
                                        </CardHeader>
                                        <CardContent />
                                    </Card>
                                );
                            })}
                        </div>
                    </div>
                </section>

                <footer className="border-t border-zinc-800">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
                        <div className="flex items-center gap-2 text-sm font-medium text-zinc-300">
                            <AppLogoIcon className="size-5 text-emerald-400" />
                            Outpatient Medical Consultation Tracker
                        </div>
                        <span className="text-xs text-zinc-600">Clinical operations system</span>
                    </div>
                </footer>
            </main>
        </>
    );
}

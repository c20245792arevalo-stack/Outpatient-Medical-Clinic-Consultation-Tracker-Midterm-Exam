import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Archive, ArchiveRestore, Pencil, Search, Trash2, Users } from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import PaginationNav, { type Paginator } from '@/components/pagination-nav';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface PatientRecord {
    id: number;
    patient_full_name: string;
    email: string | null;
    patient_phone: string;
    patient_date_of_birth: string | null;
    archived_at?: string | null;
    appointments_count?: number;
    completed_appointments_count?: number;
    pending_appointments_count?: number;
}

interface PageProps {
    patients?: Paginator<PatientRecord> | PatientRecord[];
    filters?: { search?: string; view?: 'active' | 'archived' };
}

interface FlashProps {
    [key: string]: unknown;
    flash?: {
        success?: string;
        error?: string;
    };
}

export default function PatientsIndex({ patients = [], filters }: PageProps): React.ReactElement {
    const { flash } = usePage<FlashProps>().props;
    const [search, setSearch] = useState(filters?.search ?? '');
    const view = filters?.view ?? 'active';
    const didMount = useRef(false);

    useEffect(() => {
        if (!didMount.current) {
            didMount.current = true;
            return;
        }

        if (search === (filters?.search ?? '')) {
            return;
        }

        const timeout = window.setTimeout(() => {
            router.get('/patients', { search: search || undefined, view }, {
                preserveState: false,
                preserveScroll: true,
                replace: true,
            });
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [search, filters?.search, view]);

    const rows = (Array.isArray(patients) ? patients : patients.data ?? []).slice(0, 10);

    const switchView = (nextView: 'active' | 'archived') => {
        router.get('/patients', { search: search || undefined, view: nextView }, {
            preserveState: false,
            preserveScroll: true,
        });
    };

    const archive = (patient: PatientRecord) => {
        if (confirm(`Archive ${patient.patient_full_name}? The patient will move to Archived Patients.`)) {
            router.patch(`/patients/${patient.id}/archive`, {}, {
                preserveScroll: true,
                preserveState: false,
            });
        }
    };

    const restore = (patient: PatientRecord) => {
        if (confirm(`Restore ${patient.patient_full_name}?`)) {
            router.patch(`/patients/${patient.id}/restore`, {}, {
                preserveScroll: true,
                preserveState: false,
            });
        }
    };

    const destroy = (patient: PatientRecord) => {
        if (confirm(`Delete ${patient.patient_full_name}?`)) {
            router.delete(`/patients/${patient.id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Patients', href: '/patients' }]}>
            <Head title="Patients" />
            <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">Patients</h1>
                        <p className="text-sm text-muted-foreground">Manage patient information and appointment history.</p>
                    </div>
                    {view === 'active' && (
                        <Link href="/patients/create"><Button className="gap-2"><Users className="h-4 w-4" />Add Patient</Button></Link>
                    )}
                </div>

                {flash?.success && (
                    <div className="rounded-lg border border-emerald-800 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="rounded-lg border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">
                        {flash.error}
                    </div>
                )}

                <Card className="rounded-xl border-neutral-800 bg-[#0D0D0D] text-neutral-100 shadow-sm">
                    <CardHeader className="flex flex-col gap-4 space-y-0 pb-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="text-xl font-bold text-white">
                                {view === 'archived' ? 'Archived Patient Records' : 'Active Patient Records'}
                            </CardTitle>
                            <CardDescription className="mt-1 text-neutral-400">
                                {!Array.isArray(patients) ? patients.total : rows.length} record(s) found
                            </CardDescription>
                        </div>
                        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                            <div className="flex rounded-lg border border-neutral-800 bg-neutral-950 p-1">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={view === 'active' ? 'secondary' : 'ghost'}
                                    onClick={() => switchView('active')}
                                    className="h-8"
                                >
                                    Active Patients
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={view === 'archived' ? 'secondary' : 'ghost'}
                                    onClick={() => switchView('archived')}
                                    className="h-8"
                                >
                                    Archived Patients
                                </Button>
                            </div>
                            <div className="relative w-full sm:w-72">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                                <Input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search patient name or email..."
                                    className="h-10 rounded-lg border-neutral-800 bg-neutral-950 pl-9 text-neutral-100 placeholder:text-neutral-500 focus-visible:ring-neutral-700"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto rounded-lg border border-neutral-800">
                            <Table className="min-w-[820px]">
                                <TableHeader className="bg-neutral-950/90">
                                    <TableRow className="border-neutral-800">
                                        <TableHead className="text-neutral-400">Name</TableHead>
                                        <TableHead className="text-neutral-400">Email</TableHead>
                                        <TableHead className="text-neutral-400">Contact</TableHead>
                                        <TableHead className="text-neutral-400">Date of Birth</TableHead>
                                        <TableHead className="text-neutral-400">Appointments</TableHead>
                                        <TableHead className="text-right text-neutral-400">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {rows.length ? rows.map((patient) => {
                                        const completedCount = patient.completed_appointments_count ?? 0;
                                        const pendingCount = patient.pending_appointments_count ?? 0;
                                        const canArchive = completedCount > 0 && pendingCount === 0;
                                        const archiveTitle = pendingCount > 0
                                            ? 'Patient has pending or upcoming appointments'
                                            : completedCount === 0
                                                ? 'A completed appointment is required'
                                                : 'Archive patient record';

                                        return (
                                            <TableRow key={patient.id} className="border-neutral-800 hover:bg-neutral-900/60">
                                                <TableCell className="font-medium text-neutral-100">
                                                    <div className="flex items-center gap-2">
                                                        {patient.patient_full_name}
                                                        {view === 'archived' && <Badge variant="outline" className="border-neutral-700 text-neutral-400">Archived</Badge>}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-neutral-300">{patient.email ?? 'N/A'}</TableCell>
                                                <TableCell className="text-neutral-300">{patient.patient_phone}</TableCell>
                                                <TableCell className="text-neutral-300">{patient.patient_date_of_birth ?? 'N/A'}</TableCell>
                                                <TableCell className="text-neutral-300">{patient.appointments_count ?? 0}</TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        {view === 'archived' ? (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => restore(patient)}
                                                                className="h-8 border-emerald-900/60 text-emerald-400 hover:bg-emerald-950"
                                                            >
                                                                <ArchiveRestore className="h-3.5 w-3.5" />Restore
                                                            </Button>
                                                        ) : (
                                                            <>
                                                                <Link href={`/patients/${patient.id}/edit`}>
                                                                    <Button variant="outline" size="sm" className="h-8 border-neutral-800">
                                                                        <Pencil className="h-3.5 w-3.5" />Edit
                                                                    </Button>
                                                                </Link>
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    disabled={!canArchive}
                                                                    title={archiveTitle}
                                                                    onClick={() => archive(patient)}
                                                                    className="h-8 border-amber-900/60 text-amber-400 hover:bg-amber-950 disabled:cursor-not-allowed disabled:opacity-40"
                                                                >
                                                                    <Archive className="h-3.5 w-3.5" />Archive
                                                                </Button>
                                                                <Button variant="outline" size="sm" onClick={() => destroy(patient)} className="h-8 border-red-900/60 text-red-400 hover:bg-red-950">
                                                                    <Trash2 className="h-3.5 w-3.5" />Delete
                                                                </Button>
                                                            </>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    }) : (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-28 text-center text-neutral-400">
                                                {view === 'archived' ? 'No archived patients found.' : 'No active patients found.'}
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
                {!Array.isArray(patients) && patients && <PaginationNav paginator={patients} />}
            </div>
        </AppLayout>
    );
}

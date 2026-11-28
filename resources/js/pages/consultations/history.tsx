import React, { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';

import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Archive, Search, Users, CalendarCheck } from 'lucide-react';

interface PatientRecord {
    id?: number | string;
    patient_full_name?: string | null;
}

interface DoctorRecord {
    id?: number | string;
    doctor_name?: string | null;
}

interface CompletedAppointment {
    id: number | string;
    consultation_date?: string | null;
    diagnosis_notes?: string | null;
    status?: string | null;
    patient?: PatientRecord | null;
    doctor?: DoctorRecord | null;
}

interface ConsultationStats {
    totalPatients?: number;
    consultationsToday?: number;
}

interface ConsultationHistoryProps {
    completedAppointments?: CompletedAppointment[];
    stats?: ConsultationStats;
}

const breadcrumbs = [{ title: 'Consultation History', href: '/consultations/history' }];

export default function ConsultationHistory({
    completedAppointments = [],
    stats = {},
}: ConsultationHistoryProps) {
    const [search, setSearch] = useState<string>('');

    const filteredRecords = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return completedAppointments;

        return completedAppointments.filter((appointment) =>
            (appointment.patient?.patient_full_name ?? '').toLowerCase().includes(term),
        );
    }, [completedAppointments, search]);

    const featuredRecords = filteredRecords.slice(0, 6);

    const formatDate = (date?: string | null): string => {
        if (!date) return 'Not recorded';
        const parsed = new Date(date);
        return Number.isNaN(parsed.getTime())
            ? date
            : parsed.toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });
    };

    const formatDoctorName = (name?: string | null): string => {
        const trimmedName = name?.trim();
        if (!trimmedName) return 'N/A';

        const nameWithoutPrefix = trimmedName
            .replace(/^(?:dr\.?|doctor)\s+/i, '')
            .replace(/^dr\.?(?=\s)/i, '')
            .trim();

        return `Dr. ${nameWithoutPrefix}`;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Consultation History" />

            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-8">
                <div className="flex items-center gap-3">
                    <Archive className="h-7 w-7 text-primary" />
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Consultation History</h1>
                        <p className="text-sm text-muted-foreground">Completed outpatient consultation records</p>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                            <Users className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{stats.totalPatients ?? 0}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Total Consultations Today</CardTitle>
                            <CalendarCheck className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{stats.consultationsToday ?? 0}</div>
                        </CardContent>
                    </Card>
                </div>

                {featuredRecords.length > 0 && (
                    <section className="rounded-xl border bg-card p-4 md:px-16 md:py-6">
                        <div className="mb-4">
                            <h2 className="font-semibold">Recent Completed Consultations</h2>
                            <p className="text-sm text-muted-foreground">Latest archived patient records</p>
                        </div>
                        <Carousel className="w-full" opts={{ align: 'start', loop: false }}>
                            <CarouselContent>
                                {featuredRecords.map((appointment) => (
                                    <CarouselItem key={appointment.id} className="md:basis-1/2 lg:basis-1/3">
                                        <Card className="h-full">
                                            <CardHeader>
                                                <CardTitle className="truncate text-base">
                                                    {appointment.patient?.patient_full_name ?? 'Unknown Patient'}
                                                </CardTitle>
                                                <p className="text-sm text-muted-foreground">
                                                    {formatDoctorName(appointment.doctor?.doctor_name)}
                                                </p>
                                            </CardHeader>
                                            <CardContent className="space-y-2 text-sm">
                                                <p>
                                                    <span className="font-medium">Date:</span>{' '}
                                                    {formatDate(appointment.consultation_date)}
                                                </p>
                                                <p className="line-clamp-3">
                                                    <span className="font-medium">Diagnosis:</span>{' '}
                                                    {appointment.diagnosis_notes || 'No diagnosis recorded'}
                                                </p>
                                            </CardContent>
                                        </Card>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                            <CarouselPrevious className="hidden md:flex" />
                            <CarouselNext className="hidden md:flex" />
                        </Carousel>
                    </section>
                )}

                <Card>
                    <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle>Completed Records</CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {filteredRecords.length} record(s) found
                            </p>
                        </div>
                        <div className="relative w-full sm:w-72">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search patient name..."
                                className="pl-9"
                                aria-label="Search completed patient records"
                            />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-16">No.</TableHead>
                                        <TableHead>Patient</TableHead>
                                        <TableHead>Doctor</TableHead>
                                        <TableHead>Consultation Date</TableHead>
                                        <TableHead>Diagnosis / Notes</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredRecords.length > 0 ? (
                                        filteredRecords.map((appointment, index) => (
                                            <TableRow key={appointment.id}>
                                                <TableCell className="font-medium">{index + 1}</TableCell>
                                                <TableCell>{appointment.patient?.patient_full_name ?? 'N/A'}</TableCell>
                                                <TableCell>{formatDoctorName(appointment.doctor?.doctor_name)}</TableCell>
                                                <TableCell>{formatDate(appointment.consultation_date)}</TableCell>
                                                <TableCell>
                                                    {appointment.diagnosis_notes ?? 'No diagnosis recorded'}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="rounded-full border border-green-500/40 bg-green-500/10 px-2 py-1 text-xs font-medium capitalize text-green-600 dark:text-green-400">
                                                        Completed
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                                {search
                                                    ? 'No completed patient records match your search.'
                                                    : 'No completed consultation records found.'}
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
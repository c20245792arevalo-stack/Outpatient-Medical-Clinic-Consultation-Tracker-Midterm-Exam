import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CalendarCheck, History, Stethoscope, Users, FileText } from 'lucide-react';

interface PatientRecord {
    patient_full_name?: string | null;
}

interface DoctorRecord {
    doctor_name?: string | null;
    doctor_specialty?: string | null;
}

interface CompletedAppointment {
    id: number;
    consultation_date?: string | null;
    diagnosis_notes?: string | null;
    status?: string | null;
    patient?: PatientRecord | null;
    doctor?: DoctorRecord | null;
}

interface DashboardStats {
    patients?: number;
    doctors?: number;
    appointmentsToday?: number;
    prescriptions?: number;
}

interface DashboardProps {
    completedAppointments?: CompletedAppointment[];
    stats?: DashboardStats;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
];

function formatDate(value?: string | null): string {
    if (!value) return 'Not recorded';

    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function Dashboard({
    completedAppointments = [],
    stats = {},
}: DashboardProps): React.ReactElement {
    const metricCards = [
        { title: 'Patients', value: stats.patients ?? 0, icon: Users },
        { title: 'Doctors', value: stats.doctors ?? 0, icon: Stethoscope },
        { title: 'Appointments Today', value: stats.appointmentsToday ?? 0, icon: CalendarCheck },
        { title: 'Prescriptions', value: stats.prescriptions ?? 0, icon: FileText },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-8">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-sm text-muted-foreground">Outpatient clinic overview</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {metricCards.map((metric) => {
                        const Icon = metric.icon;

                        return (
                            <Card key={metric.title}>
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                                    <Icon className="size-5 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold">{metric.value}</div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <History className="size-5 text-primary" />
                                <div>
                                    <CardTitle>Consultation History</CardTitle>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Recent completed outpatient consultations
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/consultations/history"
                                className="shrink-0 text-sm font-medium text-primary underline-offset-4 hover:underline"
                            >
                                View all
                            </Link>
                        </div>
                    </CardHeader>
                    <CardContent className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Patient</TableHead>
                                    <TableHead>Doctor</TableHead>
                                    <TableHead>Consultation Date</TableHead>
                                    <TableHead>Diagnosis / Notes</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {completedAppointments.length > 0 ? (
                                    completedAppointments.map((appointment) => (
                                        <TableRow key={appointment.id}>
                                            <TableCell className="font-medium">
                                                {appointment.patient?.patient_full_name ?? 'Unknown Patient'}
                                            </TableCell>
                                            <TableCell>
                                                {appointment.doctor?.doctor_name ?? 'Unknown Doctor'}
                                            </TableCell>
                                            <TableCell>{formatDate(appointment.consultation_date)}</TableCell>
                                            <TableCell>
                                                {appointment.diagnosis_notes ?? 'No diagnosis recorded'}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                            No completed consultations found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

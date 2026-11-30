import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import PaginationNav, { type Paginator } from '@/components/pagination-nav';

type AppointmentRecord = {
    id: number;
    consultation_date: string;
    diagnosis_notes?: string | null;
    status?: string | null;
    patient?: {
        patient_full_name?: string | null;
    } | null;
    doctor?: {
        doctor_name?: string | null;
        doctor_fee?: number | string | null;
    } | null;
};

type AppointmentsPageProps = {
    appointments?: Paginator<AppointmentRecord> | AppointmentRecord[];
};

export default function AppointmentsIndex({ appointments = [] }: AppointmentsPageProps) {
    const rows = Array.isArray(appointments)
        ? [...appointments].slice(0, 10)
        : [...(appointments?.data ?? [])].slice(0, 10);

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to cancel this appointment?')) {
            router.delete(`/appointments/${id}`);
        }
    };

    return (
        <AppLayout>
            <Head title="Appointments" />

            <div className="p-8 max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold tracking-tight">Appointments List</h1>
                    <Link href="/appointments/create">
                        <Button>Add Appointment</Button>
                    </Link>
                </div>

                <div className="rounded-md border bg-card shadow-sm">
                    <div className="overflow-x-auto">
                        <Table className="min-w-[980px]">
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-16">No.</TableHead>
                                    <TableHead>Patient</TableHead>
                                    <TableHead>Doctor</TableHead>
                                    <TableHead>Doctor Fee</TableHead>
                                    <TableHead>Consultation Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Diagnosis / Notes</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rows.length > 0 ? (
                                    rows.map((item, index) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium">
                                                {!Array.isArray(appointments) && appointments?.from
                                                    ? appointments.from + index
                                                    : index + 1}
                                            </TableCell>
                                            <TableCell>{item.patient?.patient_full_name ?? 'N/A'}</TableCell>
                                            <TableCell>{item.doctor?.doctor_name ?? 'N/A'}</TableCell>
                                            <TableCell>
                                                {item.doctor?.doctor_fee != null
                                                    ? `₱${Number(item.doctor.doctor_fee).toFixed(2)}`
                                                    : 'N/A'}
                                            </TableCell>
                                            <TableCell>{item.consultation_date}</TableCell>
                                            <TableCell>
                                                {(() => {
                                                    const status = (item.status ?? 'pending').toLowerCase();
                                                    const classes =
                                                        status === 'completed'
                                                            ? 'border-green-500/40 bg-green-500/10 text-green-600 dark:text-green-400'
                                                            : status === 'cancelled'
                                                                ? 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400'
                                                                : 'border-yellow-500/40 bg-yellow-500/10 text-yellow-700 dark:text-yellow-300';

                                                    return (
                                                        <span className={`rounded-full border px-2 py-1 text-xs font-medium capitalize ${classes}`}>
                                                            {status}
                                                        </span>
                                                    );
                                                })()}
                                            </TableCell>
                                            <TableCell>{item.diagnosis_notes ?? 'No records'}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/appointments/${item.id}/edit`}>
                                                        <Button variant="outline" size="sm">
                                                            Edit
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        onClick={() => handleDelete(item.id)}
                                                    >
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
                                            No appointments found in the database.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                        {!Array.isArray(appointments) && appointments && (
                            <PaginationNav paginator={appointments} />
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
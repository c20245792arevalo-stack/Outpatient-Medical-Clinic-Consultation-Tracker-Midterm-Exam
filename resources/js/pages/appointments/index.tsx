import React from 'react';
import { Head, Link } from '@inertiajs/react';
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

type AppointmentRecord = {
    id: number;
    consultation_date: string;
    diagnosis_notes?: string | null;
    patient?: {
        patient_full_name?: string | null;
    } | null;
    doctor?: {
        doctor_name?: string | null;
    } | null;
};

type AppointmentsPageProps = {
    appointments?: AppointmentRecord[] | { data?: AppointmentRecord[] };
};

export default function AppointmentsIndex({ appointments = [] }: AppointmentsPageProps) {
    const rows = Array.isArray(appointments) ? appointments : appointments?.data ?? [];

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
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Patient</TableHead>
                                <TableHead>Doctor</TableHead>
                                <TableHead>Consultation Date</TableHead>
                                <TableHead>Diagnosis / Notes</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.length > 0 ? (
                                rows.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="font-medium">{item.id}</TableCell>
                                        <TableCell>{item.patient?.patient_full_name ?? 'N/A'}</TableCell>
                                        <TableCell>{item.doctor?.doctor_name ?? 'N/A'}</TableCell>
                                        <TableCell>{item.consultation_date}</TableCell>
                                        <TableCell>{item.diagnosis_notes ?? 'No records'}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                                        No appointments found in the database.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </AppLayout>
    );
}
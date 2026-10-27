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
    TableRow
} from '@/components/ui/table';

type PrescriptionRecord = {
    id: number;
    prescribe_medicine_name?: string | null;
    prescribe_dosage?: string | null;
    appointment?: {
        patient?: {
            patient_full_name?: string | null;
        } | null;
    } | null;
};

type PrescriptionsPageProps = {
    prescriptions?: PrescriptionRecord[] | { data?: PrescriptionRecord[] };
};

export default function PrescriptionsIndex({ prescriptions = [] }: PrescriptionsPageProps) {
    const rows = Array.isArray(prescriptions) ? prescriptions : prescriptions?.data ?? [];

    return (
        <AppLayout>
            <Head title="Prescriptions" />

            <div className="p-8 max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold tracking-tight">Prescriptions List</h1>
                    <Link href="/prescriptions/create">
                        <Button>Add Prescription</Button>
                    </Link>
                </div>

                <div className="rounded-md border bg-card shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Patient</TableHead>
                                <TableHead>Medicine Name</TableHead>
                                <TableHead>Dosage</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.length > 0 ? (
                                rows.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="font-medium">{item.id}</TableCell>
                                        <TableCell>{item.appointment?.patient?.patient_full_name ?? 'N/A'}</TableCell>
                                        <TableCell>{item.prescribe_medicine_name ?? 'N/A'}</TableCell>
                                        <TableCell>{item.prescribe_dosage ?? 'N/A'}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                                        No prescriptions found in the database.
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
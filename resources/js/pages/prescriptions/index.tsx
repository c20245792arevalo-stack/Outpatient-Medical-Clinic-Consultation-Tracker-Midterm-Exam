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

type PrescriptionRecord = {
    id: number;
    prescribe_medicine_name?: string | null;
    prescribe_dosage?: string | null;
    patient?: {
        name?: string | null;
        patient_full_name?: string | null;
    } | null;
};

type PrescriptionsPageProps = {
    prescriptions?: PrescriptionRecord[];
};

export default function PrescriptionsIndex({ prescriptions = [] }: PrescriptionsPageProps) {
    const rows = prescriptions ?? [];

    return (
        <AppLayout>
            <Head title="Prescriptions" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Prescriptions List</h1>
                    <Link href="/prescriptions/create">
                        <Button>Add Prescription</Button>
                    </Link>
                </div>

                <div className="overflow-x-auto rounded-md border bg-card shadow-sm">
                    <Table className="min-w-[720px]">
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-14 text-center">#</TableHead>
                                <TableHead>Patient</TableHead>
                                <TableHead>Medicine Name</TableHead>
                                <TableHead>Dosage</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.length > 0 ? (
                                rows.map((item, index) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="w-14 text-center font-medium text-muted-foreground">
                                            {index + 1}
                                        </TableCell>
                                        <TableCell>{item.patient?.name ?? item.patient?.patient_full_name ?? 'N/A'}</TableCell>
                                        <TableCell>{item.prescribe_medicine_name ?? 'N/A'}</TableCell>
                                        <TableCell>{item.prescribe_dosage ?? 'N/A'}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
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
import React from 'react';
import { Head } from '@inertiajs/react';
import { Users } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PaginationNav, { type Paginator } from '@/components/pagination-nav';

interface PatientRecord { id: number; patient_full_name: string; email: string; patient_phone: string; patient_date_of_birth: string | null; appointments_count?: number }
interface PageProps { patients?: Paginator<PatientRecord> | PatientRecord[] }

export default function PatientsIndex({ patients = [] }: PageProps): React.ReactElement {
    const rows = (Array.isArray(patients) ? patients : patients.data ?? []).slice(0, 10);

    return (
        <AppLayout breadcrumbs={[{ title: 'Patients', href: '/patients' }]}>
            <Head title="Patients" />
            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-8">
                <div className="flex items-center gap-3"><Users className="size-7 text-primary" /><h1 className="text-2xl font-bold">Patients</h1></div>
                <Card>
                    <CardHeader><CardTitle>Patient Records</CardTitle></CardHeader>
                    <CardContent className="overflow-x-auto">
                        <Table>
                            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Contact</TableHead><TableHead>Date of Birth</TableHead><TableHead>Appointments</TableHead></TableRow></TableHeader>
                            <TableBody>{rows.length ? rows.map((patient) => (
                                <TableRow key={patient.id}><TableCell className="font-medium">{patient.patient_full_name}</TableCell><TableCell>{patient.email}</TableCell><TableCell>{patient.patient_phone}</TableCell><TableCell>{patient.patient_date_of_birth ?? 'N/A'}</TableCell><TableCell>{patient.appointments_count ?? 0}</TableCell></TableRow>
                            )) : <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No patients found.</TableCell></TableRow>}</TableBody>
                        </Table>
                    </CardContent>
                </Card>
                {!Array.isArray(patients) && patients && <PaginationNav paginator={patients} />}
            </div>
        </AppLayout>
    );
}

import React from 'react';
import { Head } from '@inertiajs/react';
import { Stethoscope } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PaginationNav, { type Paginator } from '@/components/pagination-nav';

interface DoctorRecord { id: number; doctor_name: string; doctor_specialty: string; doctor_fee: number | string; appointments_count?: number }
interface PageProps { doctors?: Paginator<DoctorRecord> | DoctorRecord[] }

export default function DoctorsIndex({ doctors = [] }: PageProps): React.ReactElement {
    const rows = (Array.isArray(doctors) ? doctors : doctors.data ?? []).slice(0, 10);

    return (
        <AppLayout breadcrumbs={[{ title: 'Doctors', href: '/doctors' }]}>
            <Head title="Doctors" />
            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-8">
                <div className="flex items-center gap-3"><Stethoscope className="size-7 text-primary" /><h1 className="text-2xl font-bold">Doctors</h1></div>
                <Card><CardHeader><CardTitle>Doctor Records</CardTitle></CardHeader><CardContent className="overflow-x-auto">
                    <Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Specialty</TableHead><TableHead>Fee</TableHead><TableHead>Appointments</TableHead></TableRow></TableHeader>
                        <TableBody>{rows.length ? rows.map((doctor) => (
                            <TableRow key={doctor.id}><TableCell className="font-medium">{doctor.doctor_name}</TableCell><TableCell>{doctor.doctor_specialty}</TableCell><TableCell>₱{Number(doctor.doctor_fee).toFixed(2)}</TableCell><TableCell>{doctor.appointments_count ?? 0}</TableCell></TableRow>
                        )) : <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No doctors found.</TableCell></TableRow>}</TableBody>
                    </Table>
                </CardContent></Card>
                {!Array.isArray(doctors) && doctors && <PaginationNav paginator={doctors} />}
            </div>
        </AppLayout>
    );
}

import React, { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Search, Stethoscope, Trash2 } from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import PaginationNav, { type Paginator } from '@/components/pagination-nav';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface DoctorRecord { id: number; doctor_name: string; doctor_specialty: string; doctor_fee: number | string; appointments_count?: number }
interface PageProps { doctors?: Paginator<DoctorRecord> | DoctorRecord[]; filters?: { search?: string } }

export default function DoctorsIndex({ doctors = [], filters }: PageProps): React.ReactElement {
    const [search, setSearch] = useState(filters?.search ?? '');

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            router.get('/doctors', { search: search || undefined, page: undefined }, { preserveState: true, replace: true });
        }, 300);
        return () => window.clearTimeout(timeout);
    }, [search]);

    const rows = (Array.isArray(doctors) ? doctors : doctors.data ?? []).slice(0, 10);

    const destroy = (doctor: DoctorRecord) => {
        if (confirm(`Delete ${doctor.doctor_name}?`)) router.delete(`/doctors/${doctor.id}`);
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Doctors', href: '/doctors' }]}>
            <Head title="Doctors" />
            <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div><h1 className="text-2xl font-bold tracking-tight text-foreground">Doctors</h1><p className="text-sm text-muted-foreground">Manage clinical staff and consultation fees.</p></div>
                    <Link href="/doctors/create"><Button className="gap-2"><Stethoscope className="h-4 w-4" />Add Doctor</Button></Link>
                </div>

                <Card className="rounded-xl border-neutral-800 bg-[#0D0D0D] text-neutral-100 shadow-sm">
                    <CardHeader className="flex flex-col gap-4 space-y-0 pb-5 sm:flex-row sm:items-center sm:justify-between">
                        <div><CardTitle className="text-xl font-bold text-white">Doctor Records</CardTitle><CardDescription className="mt-1 text-neutral-400">{!Array.isArray(doctors) ? doctors.total : rows.length} record(s) found</CardDescription></div>
                        <div className="relative w-full sm:w-72"><Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search doctor name or specialty..." className="h-10 rounded-lg border-neutral-800 bg-neutral-950 pl-9 text-neutral-100 placeholder:text-neutral-500 focus-visible:ring-neutral-700" /></div>
                    </CardHeader>
                    <CardContent><div className="overflow-x-auto rounded-lg border border-neutral-800">
                        <Table className="min-w-[760px]"><TableHeader className="bg-neutral-950/90"><TableRow className="border-neutral-800"><TableHead className="text-neutral-400">Name</TableHead><TableHead className="text-neutral-400">Specialty</TableHead><TableHead className="text-neutral-400">Fee</TableHead><TableHead className="text-neutral-400">Appointments</TableHead><TableHead className="text-right text-neutral-400">Actions</TableHead></TableRow></TableHeader>
                            <TableBody>{rows.length ? rows.map((doctor) => (
                                <TableRow key={doctor.id} className="border-neutral-800 hover:bg-neutral-900/60"><TableCell className="font-medium text-neutral-100">{doctor.doctor_name}</TableCell><TableCell className="text-neutral-300">{doctor.doctor_specialty}</TableCell><TableCell className="text-neutral-300">₱{Number(doctor.doctor_fee).toFixed(2)}</TableCell><TableCell className="text-neutral-300">{doctor.appointments_count ?? 0}</TableCell><TableCell className="text-right"><div className="flex justify-end gap-2"><Link href={`/doctors/${doctor.id}/edit`}><Button variant="outline" size="sm" className="h-8 border-neutral-800"><Pencil className="h-3.5 w-3.5" />Edit</Button></Link><Button variant="outline" size="sm" onClick={() => destroy(doctor)} className="h-8 border-red-900/60 text-red-400 hover:bg-red-950"><Trash2 className="h-3.5 w-3.5" />Delete</Button></div></TableCell></TableRow>
                            )) : <TableRow><TableCell colSpan={5} className="h-28 text-center text-neutral-400">No doctors found.</TableCell></TableRow>}</TableBody>
                        </Table>
                    </div></CardContent>
                </Card>
                {!Array.isArray(doctors) && doctors && <PaginationNav paginator={doctors} />}
            </div>
        </AppLayout>
    );
}

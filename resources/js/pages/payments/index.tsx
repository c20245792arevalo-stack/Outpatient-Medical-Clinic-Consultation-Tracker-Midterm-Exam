import React, { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { CheckCircle2, Search } from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import PaginationNav, { type Paginator } from '@/components/pagination-nav';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface PaymentRecord {
    id: number;
    appointment_id: number;
    total_bill_amount: number | string;
    payment_status: string;
    appointment?: { patient?: { patient_full_name?: string }; doctor?: { doctor_name?: string } };
}
interface PageProps { payments?: Paginator<PaymentRecord> | PaymentRecord[]; filters?: { search?: string } }

export default function PaymentsIndex({ payments = [], filters }: PageProps): React.ReactElement {
    const [search, setSearch] = useState(filters?.search ?? '');

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            router.get('/payments', { search: search || undefined, page: undefined }, { preserveState: true, replace: true });
        }, 300);
        return () => window.clearTimeout(timeout);
    }, [search]);

    const rows = (Array.isArray(payments) ? payments : payments.data ?? []).slice(0, 10);

    const markPaid = (payment: PaymentRecord) => {
        if (payment.payment_status !== 'paid') {
            router.patch(`/payments/${payment.id}/mark-paid`);
        }
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Payments', href: '/payments' }]}>
            <Head title="Payments" />
            <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div><h1 className="text-2xl font-bold tracking-tight text-foreground">Payments</h1><p className="text-sm text-muted-foreground">Review billing records and payment status.</p></div>
                </div>

                <Card className="rounded-xl border-neutral-800 bg-[#0D0D0D] text-neutral-100 shadow-sm">
                    <CardHeader className="flex flex-col gap-4 space-y-0 pb-5 sm:flex-row sm:items-center sm:justify-between">
                        <div><CardTitle className="text-xl font-bold text-white">Billing Records</CardTitle><CardDescription className="mt-1 text-neutral-400">{!Array.isArray(payments) ? payments.total : rows.length} record(s) found</CardDescription></div>
                        <div className="relative w-full sm:w-72"><Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search patient, doctor, or status..." className="h-10 rounded-lg border-neutral-800 bg-neutral-950 pl-9 text-neutral-100 placeholder:text-neutral-500 focus-visible:ring-neutral-700" /></div>
                    </CardHeader>
                    <CardContent><div className="overflow-x-auto rounded-lg border border-neutral-800">
                        <Table className="min-w-[820px]"><TableHeader className="bg-neutral-950/90"><TableRow className="border-neutral-800"><TableHead className="text-neutral-400">Appointment</TableHead><TableHead className="text-neutral-400">Patient</TableHead><TableHead className="text-neutral-400">Doctor</TableHead><TableHead className="text-neutral-400">Total Bill</TableHead><TableHead className="text-neutral-400">Status</TableHead><TableHead className="text-right text-neutral-400">Actions</TableHead></TableRow></TableHeader>
                            <TableBody>{rows.length ? rows.map((payment) => {
                                const status = payment.payment_status.toLowerCase();
                                const badgeClass = status === 'paid' ? 'border-emerald-700/60 bg-emerald-950/60 text-emerald-400' : status === 'cancelled' ? 'border-red-700/60 bg-red-950/60 text-red-400' : 'border-amber-700/60 bg-amber-950/60 text-amber-400';
                                return (
                                    <TableRow key={payment.id} className="border-neutral-800 hover:bg-neutral-900/60"><TableCell className="text-neutral-300">#{payment.appointment_id}</TableCell><TableCell className="font-medium text-neutral-100">{payment.appointment?.patient?.patient_full_name ?? 'N/A'}</TableCell><TableCell className="text-neutral-300">{payment.appointment?.doctor?.doctor_name ?? 'N/A'}</TableCell><TableCell className="text-neutral-300">₱{Number(payment.total_bill_amount).toFixed(2)}</TableCell><TableCell><Badge className={`capitalize ${badgeClass}`}>{payment.payment_status}</Badge></TableCell><TableCell className="text-right"><Button variant="outline" size="sm" disabled={status === 'paid'} onClick={() => markPaid(payment)} className="h-8 border-neutral-800"><CheckCircle2 className="h-3.5 w-3.5" />{status === 'paid' ? 'Paid' : 'Mark Paid'}</Button></TableCell></TableRow>
                                );
                            }) : <TableRow><TableCell colSpan={6} className="h-28 text-center text-neutral-400">No payments found.</TableCell></TableRow>}</TableBody>
                        </Table>
                    </div></CardContent>
                </Card>
                {!Array.isArray(payments) && payments && <PaginationNav paginator={payments} />}
            </div>
        </AppLayout>
    );
}

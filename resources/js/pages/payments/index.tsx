import React from 'react';
import { Head } from '@inertiajs/react';
import { CreditCard } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PaginationNav, { type Paginator } from '@/components/pagination-nav';

interface PaymentRecord { id: number; appointment_id: number; total_bill_amount: number | string; payment_status: string; appointment?: { patient?: { patient_full_name?: string }; doctor?: { doctor_name?: string } } }
interface PageProps { payments?: Paginator<PaymentRecord> | PaymentRecord[] }

export default function PaymentsIndex({ payments = [] }: PageProps): React.ReactElement {
    const rows = (Array.isArray(payments) ? payments : payments.data ?? []).slice(0, 10);

    return (
        <AppLayout breadcrumbs={[{ title: 'Payments', href: '/payments' }]}>
            <Head title="Payments" />
            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-8">
                <div className="flex items-center gap-3"><CreditCard className="size-7 text-primary" /><h1 className="text-2xl font-bold">Payments</h1></div>
                <Card><CardHeader><CardTitle>Billing Records</CardTitle></CardHeader><CardContent className="overflow-x-auto">
                    <Table><TableHeader><TableRow><TableHead>Appointment</TableHead><TableHead>Patient</TableHead><TableHead>Doctor</TableHead><TableHead>Total Bill</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                        <TableBody>{rows.length ? rows.map((payment) => (
                            <TableRow key={payment.id}><TableCell>#{payment.appointment_id}</TableCell><TableCell>{payment.appointment?.patient?.patient_full_name ?? 'N/A'}</TableCell><TableCell>{payment.appointment?.doctor?.doctor_name ?? 'N/A'}</TableCell><TableCell>₱{Number(payment.total_bill_amount).toFixed(2)}</TableCell><TableCell className="capitalize">{payment.payment_status}</TableCell></TableRow>
                        )) : <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No payments found.</TableCell></TableRow>}</TableBody>
                    </Table>
                </CardContent></Card>
                {!Array.isArray(payments) && payments && <PaginationNav paginator={payments} />}
            </div>
        </AppLayout>
    );
}

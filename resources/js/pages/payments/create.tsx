import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CreditCard, Save } from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface AppointmentOption {
    id: number;
    consultation_date: string;
    status?: string | null;
    patient?: { patient_full_name?: string | null } | null;
    doctor?: { doctor_name?: string | null } | null;
}

interface CreatePaymentProps {
    appointments: AppointmentOption[];
}

interface PaymentForm {
    [key: string]: string;
}

function formatDate(value: string): string {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function CreatePayment({ appointments }: CreatePaymentProps): React.ReactElement {
    const form = useForm<PaymentForm>({
        appointment_id: '',
        total_bill_amount: '',
        payment_status: 'pending',
        payment_method: '',
        notes: '',
    });

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/payments', { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Payments', href: '/payments' }, { title: 'Record Payment', href: '/payments/create' }]}>
            <Head title="Record Payment" />

            <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6 lg:p-8">
                <Link href="/payments" className="inline-flex">
                    <Button variant="outline" className="gap-2 border-neutral-800">
                        <ArrowLeft className="h-4 w-4" />Back to Payments
                    </Button>
                </Link>

                <Card className="rounded-xl border-neutral-800 bg-[#0D0D0D] text-neutral-100">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">
                                <CreditCard className="size-5" />
                            </div>
                            <div>
                                <CardTitle className="text-xl text-white">Record Payment</CardTitle>
                                <CardDescription className="text-neutral-400">Create a billing record for a consultation appointment.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={submit} className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="appointment_id">Appointment</Label>
                                <Select value={form.data.appointment_id} onValueChange={(value) => form.setData('appointment_id', value)}>
                                    <SelectTrigger id="appointment_id" className="border-neutral-800 bg-neutral-950 text-neutral-100">
                                        <SelectValue placeholder="Select an appointment" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {appointments.map((appointment) => (
                                            <SelectItem key={appointment.id} value={String(appointment.id)}>
                                                #{appointment.id} — {appointment.patient?.patient_full_name ?? 'Unknown Patient'} · {appointment.doctor?.doctor_name ?? 'Unknown Doctor'} · {formatDate(appointment.consultation_date)}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {form.errors.appointment_id && <p className="text-xs text-red-400">{form.errors.appointment_id}</p>}
                                {appointments.length === 0 && <p className="text-xs text-neutral-400">No unpaid appointments are available for payment recording.</p>}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="total_bill_amount">Total Bill (₱)</Label>
                                    <Input
                                        id="total_bill_amount"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={form.data.total_bill_amount}
                                        onChange={(event) => form.setData('total_bill_amount', event.target.value)}
                                        placeholder="0.00"
                                        className="border-neutral-800 bg-neutral-950 text-neutral-100"
                                    />
                                    {form.errors.total_bill_amount && <p className="text-xs text-red-400">{form.errors.total_bill_amount}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label>Status</Label>
                                    <Select value={form.data.payment_status} onValueChange={(value) => form.setData('payment_status', value as PaymentForm['payment_status'])}>
                                        <SelectTrigger className="border-neutral-800 bg-neutral-950 text-neutral-100"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="paid">Paid</SelectItem>
                                            <SelectItem value="unpaid">Unpaid</SelectItem>
                                            <SelectItem value="pending">Pending</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="payment_method">Payment Method</Label>
                                    <Input id="payment_method" value={form.data.payment_method} onChange={(event) => form.setData('payment_method', event.target.value)} placeholder="Cash, card, bank transfer..." className="border-neutral-800 bg-neutral-950 text-neutral-100" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <Input id="notes" value={form.data.notes} onChange={(event) => form.setData('notes', event.target.value)} placeholder="Optional notes" className="border-neutral-800 bg-neutral-950 text-neutral-100" />
                                </div>
                            </div>

                            <Button type="submit" disabled={form.processing || appointments.length === 0} className="h-10 w-full gap-2 sm:w-auto">
                                <Save className="h-4 w-4" />{form.processing ? 'Recording...' : 'Record Payment'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

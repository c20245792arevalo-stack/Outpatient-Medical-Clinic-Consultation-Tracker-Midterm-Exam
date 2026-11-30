import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';

export default function AppointmentCreate() {
    const { data, setData, post, processing, errors, transform } = useForm({
        patient_name: '',
        patient_email: '',
        patient_contact: '',
        patient_date_of_birth: '',
        doctor_name: '',
        doctor_specialization: '',
        doctor_fee: '',
        appointment_date: '',
        appointment_time: '',
        diagnosis_notes: '',
        status: 'pending',
    });

    const normalizePhilippineContact = (value: string) => {
        const digits = value.replace(/\D/g, '');

        if (!digits) {
            return '';
        }

        const normalizedDigits = digits.startsWith('63') ? digits.slice(2) : digits.replace(/^0+/, '');

        return `+63${normalizedDigits}`.slice(0, 13);
    };

    const handleContactChange = (value: string) => {
        const cleaned = value
            .replace(/[^\d+]/g, '')
            .replace(/\+(?=\+)/g, '');

        const formatted = cleaned.startsWith('+')
            ? `+${cleaned.slice(1).replace(/\D/g, '')}`
            : cleaned.replace(/\D/g, '');

        setData('patient_contact', formatted.slice(0, 13));
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        transform((formData) => ({
            ...formData,
            patient_contact: normalizePhilippineContact(formData.patient_contact),
        }));
        post('/appointments');
    };

    return (
        <AppLayout>
            <Head title="Create Appointment" />

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle>New Appointment</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
                                    <div className="mb-2">
                                        <h2 className="text-lg font-semibold">Patient Details</h2>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="patient_name">Full Name</Label>
                                        <Input
                                            id="patient_name"
                                            type="text"
                                            value={data.patient_name}
                                            onChange={(e) => setData('patient_name', e.target.value)}
                                            placeholder="e.g. Alice Smith"
                                        />
                                        <InputError message={errors.patient_name} className="mt-1" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="patient_email">Email</Label>
                                        <Input
                                            id="patient_email"
                                            type="email"
                                            value={data.patient_email}
                                            onChange={(e) => setData('patient_email', e.target.value)}
                                            placeholder="alice@example.com"
                                        />
                                        <InputError message={errors.patient_email} className="mt-1" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="patient_contact">Contact Number</Label>
                                        <Input
                                            id="patient_contact"
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={13}
                                            value={data.patient_contact}
                                            onChange={(e) => handleContactChange(e.target.value)}
                                            placeholder="+63 912 345 6789"
                                        />
                                        <InputError message={errors.patient_contact} className="mt-1" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="patient_date_of_birth">Date of Birth</Label>
                                        <Input
                                            id="patient_date_of_birth"
                                            type="date"
                                            max={new Date().toISOString().split('T')[0]}
                                            value={data.patient_date_of_birth}
                                            onChange={(e) => setData('patient_date_of_birth', e.target.value)}
                                        />
                                        <InputError message={errors.patient_date_of_birth} className="mt-1" />
                                    </div>
                                </div>

                                <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
                                    <div className="mb-2">
                                        <h2 className="text-lg font-semibold">Doctor Details</h2>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="doctor_name">Doctor Name</Label>
                                        <Input
                                            id="doctor_name"
                                            type="text"
                                            value={data.doctor_name}
                                            onChange={(e) => setData('doctor_name', e.target.value)}
                                            placeholder="Dr. Grace"
                                        />
                                        <InputError message={errors.doctor_name} className="mt-1" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="doctor_specialization">Specialization</Label>
                                        <Input
                                            id="doctor_specialization"
                                            type="text"
                                            value={data.doctor_specialization}
                                            onChange={(e) => setData('doctor_specialization', e.target.value)}
                                            placeholder="Cardiology"
                                        />
                                        <InputError message={errors.doctor_specialization} className="mt-1" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="doctor_fee">Doctor Fee</Label>
                                        <Input
                                            id="doctor_fee"
                                            type="number"
                                            min="0"
                                            max="500"
                                            step="0.01"
                                            value={data.doctor_fee}
                                            onChange={(e) => setData('doctor_fee', e.target.value)}
                                            placeholder="0.00"
                                        />
                                        <InputError message={errors.doctor_fee} className="mt-1" />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
                                <div className="mb-2">
                                    <h2 className="text-lg font-semibold">Appointment Schedule</h2>
                                </div>

                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="appointment_date">Appointment Date</Label>
                                        <Input
                                            id="appointment_date"
                                            type="date"
                                            min={new Date().toISOString().split('T')[0]}
                                            value={data.appointment_date}
                                            onChange={(e) => setData('appointment_date', e.target.value)}
                                        />
                                        <InputError message={errors.appointment_date} className="mt-1" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="appointment_time">Appointment Time</Label>
                                        <Input
                                            id="appointment_time"
                                            type="time"
                                            value={data.appointment_time}
                                            onChange={(e) => setData('appointment_time', e.target.value)}
                                        />
                                        <InputError message={errors.appointment_time} className="mt-1" />
                                    </div>
                                </div>

                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="status">Status</Label>
                                        <select
                                            id="status"
                                            value={data.status}
                                            onChange={(e) => setData('status', e.target.value)}
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="completed">Completed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                        <InputError message={errors.status} className="mt-1" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="diagnosis_notes">Diagnosis / Notes</Label>
                                        <Input
                                            id="diagnosis_notes"
                                            type="text"
                                            value={data.diagnosis_notes}
                                            onChange={(e) => setData('diagnosis_notes', e.target.value)}
                                            placeholder="e.g. Follow-up consultation"
                                        />
                                        <InputError message={errors.diagnosis_notes} className="mt-1" />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-2">
                                <Button type="submit" disabled={processing} className="w-full sm:w-auto">
                                    {processing ? 'Saving...' : 'Save Appointment'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
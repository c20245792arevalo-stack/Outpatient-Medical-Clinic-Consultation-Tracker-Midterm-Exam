import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import InputError from '@/components/input-error';

type AppointmentRecord = {
    id: number;
    consultation_date?: string | null;
    diagnosis_notes?: string | null;
    status?: string | null;
    patient?: {
        patient_full_name?: string | null;
        email?: string | null;
        patient_phone?: string | null;
    } | null;
    doctor?: {
        doctor_name?: string | null;
        doctor_specialty?: string | null;
        doctor_fee?: number | string | null;
    } | null;
};

type AppointmentEditProps = {
    appointment: AppointmentRecord;
};

export default function AppointmentEdit({ appointment }: AppointmentEditProps) {
    const consultationDate = appointment.consultation_date ? appointment.consultation_date.split(' ')[0] : '';
    const consultationTime = appointment.consultation_date ? appointment.consultation_date.split(' ')[1]?.slice(0, 5) ?? '' : '';

    const { data, setData, put, processing, errors, transform } = useForm({
        patient_name: appointment.patient?.patient_full_name ?? '',
        patient_email: appointment.patient?.email ?? '',
        patient_contact: appointment.patient?.patient_phone ?? '',
        doctor_name: appointment.doctor?.doctor_name ?? '',
        doctor_specialization: appointment.doctor?.doctor_specialty ?? '',
        doctor_fee: appointment.doctor?.doctor_fee?.toString() ?? '0',
        appointment_date: consultationDate,
        appointment_time: consultationTime,
        diagnosis_notes: appointment.diagnosis_notes ?? '',
        status: appointment.status ?? 'pending',
    });

    const normalizePhilippineContact = (value: string) => {
        const digits = value.replace(/\D/g, '');
        if (!digits) return '';
        const normalizedDigits = digits.startsWith('63') ? digits.slice(2) : digits.replace(/^0+/, '');
        return `+63${normalizedDigits}`.slice(0, 13);
    };

    transform((formData) => ({
        ...formData,
        patient_contact: normalizePhilippineContact(formData.patient_contact),
    }));

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/appointments/${appointment.id}`);
    };

    return (
        <AppLayout>
            <Head title="Edit Appointment" />

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="rounded-xl border bg-card p-6 shadow-sm">
                    <h1 className="text-2xl font-bold tracking-tight">Edit Appointment</h1>

                    <form onSubmit={submit} className="mt-6 space-y-6">
                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
                                <h2 className="text-lg font-semibold">Patient Details</h2>

                                <div className="space-y-2">
                                    <label htmlFor="patient_name" className="block text-sm font-medium">Full Name</label>
                                    <Input
                                        id="patient_name"
                                        value={data.patient_name}
                                        onChange={(e) => setData('patient_name', e.target.value)}
                                    />
                                    <InputError message={errors.patient_name} className="mt-1" />
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="patient_email" className="block text-sm font-medium">Email</label>
                                    <Input
                                        id="patient_email"
                                        type="email"
                                        value={data.patient_email}
                                        onChange={(e) => setData('patient_email', e.target.value)}
                                    />
                                    <InputError message={errors.patient_email} className="mt-1" />
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="patient_contact" className="block text-sm font-medium">Contact Number</label>
                                    <Input
                                        id="patient_contact"
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={13}
                                        value={data.patient_contact}
                                        onChange={(e) => setData('patient_contact', e.target.value)}
                                    />
                                    <InputError message={errors.patient_contact} className="mt-1" />
                                </div>
                            </div>

                            <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
                                <h2 className="text-lg font-semibold">Doctor Details</h2>

                                <div className="space-y-2">
                                    <label htmlFor="doctor_name" className="block text-sm font-medium">Doctor Name</label>
                                    <Input
                                        id="doctor_name"
                                        value={data.doctor_name}
                                        onChange={(e) => setData('doctor_name', e.target.value)}
                                    />
                                    <InputError message={errors.doctor_name} className="mt-1" />
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="doctor_specialization" className="block text-sm font-medium">Specialization</label>
                                    <Input
                                        id="doctor_specialization"
                                        value={data.doctor_specialization}
                                        onChange={(e) => setData('doctor_specialization', e.target.value)}
                                    />
                                    <InputError message={errors.doctor_specialization} className="mt-1" />
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="doctor_fee" className="block text-sm font-medium">Doctor Fee</label>
                                    <Input
                                        id="doctor_fee"
                                        type="number"
                                        min="0"
                                        max="500"
                                        step="0.01"
                                        value={data.doctor_fee}
                                        onChange={(e) => setData('doctor_fee', e.target.value)}
                                    />
                                    <InputError message={errors.doctor_fee} className="mt-1" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
                            <h2 className="text-lg font-semibold">Appointment Schedule</h2>

                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label htmlFor="appointment_date" className="block text-sm font-medium">Appointment Date</label>
                                    <Input
                                        id="appointment_date"
                                        type="date"
                                        value={data.appointment_date}
                                        onChange={(e) => setData('appointment_date', e.target.value)}
                                    />
                                    <InputError message={errors.appointment_date} className="mt-1" />
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="appointment_time" className="block text-sm font-medium">Appointment Time</label>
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
                                    <label htmlFor="status" className="block text-sm font-medium">Status</label>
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
                                    <label htmlFor="diagnosis_notes" className="block text-sm font-medium">Diagnosis / Notes</label>
                                    <Input
                                        id="diagnosis_notes"
                                        value={data.diagnosis_notes}
                                        onChange={(e) => setData('diagnosis_notes', e.target.value)}
                                    />
                                    <InputError message={errors.diagnosis_notes} className="mt-1" />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Updating...' : 'Update Appointment'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}

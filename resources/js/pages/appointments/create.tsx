import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import InputError from '@/components/input-error';

type Patient = {
    id: number | string;
    patient_full_name: string;
};

type Doctor = {
    id: number | string;
    doctor_name: string;
};

type AppointmentCreateProps = {
    patients?: Patient[];
    doctors?: Doctor[];
};

export default function AppointmentCreate({ patients = [], doctors = [] }: AppointmentCreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        patient_id: '',
        doctor_id: '',
        consultation_date: '',
        diagnosis_notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/appointments');
    };

    return (
        <AppLayout>
            <Head title="Create Appointment" />

            <div className="p-8 max-w-xl mx-auto bg-card rounded-xl border shadow-sm mt-6">
                <h1 className="text-2xl font-bold mb-6">New Appointment</h1>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Select Patient</label>
                        <select
                            value={data.patient_id}
                            onChange={(e) => setData('patient_id', e.target.value)}
                            className="w-full border rounded-md p-2 bg-background text-foreground"
                        >
                            <option value="">-- Select Patient --</option>
                            {patients.map((p) => (
                                <option key={p.id} value={p.id}>{p.patient_full_name}</option>
                            ))}
                        </select>
                        <InputError message={errors.patient_id} className="mt-1" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Select Doctor</label>
                        <select
                            value={data.doctor_id}
                            onChange={(e) => setData('doctor_id', e.target.value)}
                            className="w-full border rounded-md p-2 bg-background text-foreground"
                        >
                            <option value="">-- Select Doctor --</option>
                            {doctors.map((d) => (
                                <option key={d.id} value={d.id}>{d.doctor_name}</option>
                            ))}
                        </select>
                        <InputError message={errors.doctor_id} className="mt-1" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Consultation Date & Time</label>
                        <Input
                            type="datetime-local"
                            value={data.consultation_date}
                            onChange={(e) => setData('consultation_date', e.target.value)}
                        />
                        <InputError message={errors.consultation_date} className="mt-1" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Diagnosis / Notes</label>
                        <Input
                            type="text"
                            value={data.diagnosis_notes}
                            onChange={(e) => setData('diagnosis_notes', e.target.value)}
                            placeholder="e.g., Checkup"
                        />
                        <InputError message={errors.diagnosis_notes} className="mt-1" />
                    </div>

                    <Button type="submit" disabled={processing} className="w-full">
                        {processing ? 'Saving...' : 'Save Appointment'}
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
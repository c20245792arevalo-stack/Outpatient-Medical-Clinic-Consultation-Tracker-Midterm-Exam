import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import InputError from '@/components/input-error';

type Appointment = {
    id: number | string;
    patient?: {
        patient_full_name?: string;
    };
};

type PrescriptionCreateProps = {
    appointments?: Appointment[];
};

export default function PrescriptionCreate({ appointments = [] }: PrescriptionCreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        appointment_id: '',
        prescribe_medicine_name: '',
        prescribe_dosage: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/prescriptions');
    };

    return (
        <AppLayout>
            <Head title="Create Prescription" />

            <div className="p-8 max-w-xl mx-auto bg-card rounded-xl border shadow-sm mt-6">
                <h1 className="text-2xl font-bold mb-6">New Prescription</h1>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Select Appointment / Patient</label>
                        <select
                            value={data.appointment_id}
                            onChange={(e) => setData('appointment_id', e.target.value)}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        >
                            <option value="">-- Select Appointment --</option>
                            {appointments.map((app) => (
                                <option key={app.id} value={app.id}>
                                    Appointment #{app.id} {app.patient?.patient_full_name ? `- ${app.patient.patient_full_name}` : ''}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.appointment_id} className="mt-1" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Medicine Name</label>
                        <Input
                            type="text"
                            value={data.prescribe_medicine_name}
                            onChange={(e) => setData('prescribe_medicine_name', e.target.value)}
                            placeholder="e.g., Paracetamol"
                        />
                        <InputError message={errors.prescribe_medicine_name} className="mt-1" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Dosage</label>
                        <Input
                            type="text"
                            value={data.prescribe_dosage}
                            onChange={(e) => setData('prescribe_dosage', e.target.value)}
                            placeholder="e.g., 500mg 2x a day"
                        />
                        <InputError message={errors.prescribe_dosage} className="mt-1" />
                    </div>

                    <Button type="submit" disabled={processing} className="w-full">
                        {processing ? 'Saving...' : 'Save Prescription'}
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
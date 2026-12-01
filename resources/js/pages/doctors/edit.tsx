import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';

interface DoctorRecord {
    id: number;
    doctor_name: string;
    doctor_specialty: string;
    doctor_fee: number | string;
}

interface EditDoctorProps { doctor: DoctorRecord }

export default function EditDoctor({ doctor }: EditDoctorProps): React.ReactElement {
    const { data, setData, put, processing, errors } = useForm({
        doctor_name: doctor.doctor_name,
        doctor_specialty: doctor.doctor_specialty,
        doctor_fee: String(doctor.doctor_fee),
    });

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put(`/doctors/${doctor.id}`);
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Doctors', href: '/doctors' }, { title: 'Edit Doctor', href: `/doctors/${doctor.id}/edit` }]}>
            <Head title="Edit Doctor" />
            <div className="mx-auto max-w-3xl p-4 md:p-8">
                <Card>
                    <CardHeader><CardTitle>Edit Doctor</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-5">
                            <div className="space-y-2"><Label htmlFor="doctor_name">Doctor Name</Label><Input id="doctor_name" value={data.doctor_name} onChange={(e) => setData('doctor_name', e.target.value)} required /><InputError message={errors.doctor_name} /></div>
                            <div className="grid gap-5 md:grid-cols-2">
                                <div className="space-y-2"><Label htmlFor="doctor_specialty">Specialty</Label><Input id="doctor_specialty" value={data.doctor_specialty} onChange={(e) => setData('doctor_specialty', e.target.value)} required /><InputError message={errors.doctor_specialty} /></div>
                                <div className="space-y-2"><Label htmlFor="doctor_fee">Consultation Fee</Label><Input id="doctor_fee" type="number" min="0" max="500" step="0.01" value={data.doctor_fee} onChange={(e) => setData('doctor_fee', e.target.value)} required /><InputError message={errors.doctor_fee} /></div>
                            </div>
                            <div className="flex justify-end gap-3"><Link href="/doctors"><Button type="button" variant="outline">Cancel</Button></Link><Button type="submit" disabled={processing}>{processing ? 'Saving...' : 'Save Changes'}</Button></div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

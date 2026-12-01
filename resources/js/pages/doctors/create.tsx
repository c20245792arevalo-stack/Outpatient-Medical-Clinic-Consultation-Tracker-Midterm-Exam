import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';

interface DoctorForm {
    [key: string]: string;
    doctor_name: string;
    doctor_specialty: string;
    doctor_fee: string;
}

export default function DoctorCreate(): React.ReactElement {
    const { data, setData, post, processing, errors } = useForm<DoctorForm>({
        doctor_name: '',
        doctor_specialty: '',
        doctor_fee: '',
    });

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post(route('doctors.store'));
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Doctors', href: '/doctors' }, { title: 'Add Doctor', href: '/doctors/create' }]}>
            <Head title="Add Doctor" />

            <div className="mx-auto max-w-3xl p-4 md:p-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Add Doctor</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="doctor_name">Doctor Name</Label>
                                <Input
                                    id="doctor_name"
                                    value={data.doctor_name}
                                    onChange={(event) => setData('doctor_name', event.target.value)}
                                    placeholder="Dr. Grace"
                                    required
                                />
                                <InputError message={errors.doctor_name} />
                            </div>

                            <div className="grid gap-5 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="doctor_specialty">Specialty</Label>
                                    <Input
                                        id="doctor_specialty"
                                        value={data.doctor_specialty}
                                        onChange={(event) => setData('doctor_specialty', event.target.value)}
                                        placeholder="Cardiology"
                                        required
                                    />
                                    <InputError message={errors.doctor_specialty} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="doctor_fee">Consultation Fee</Label>
                                    <Input
                                        id="doctor_fee"
                                        type="number"
                                        min="0"
                                        max="500"
                                        step="0.01"
                                        value={data.doctor_fee}
                                        onChange={(event) => setData('doctor_fee', event.target.value)}
                                        placeholder="0.00"
                                        required
                                    />
                                    <InputError message={errors.doctor_fee} />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <Link href="/doctors">
                                    <Button type="button" variant="outline">Cancel</Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving...' : 'Add Doctor'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

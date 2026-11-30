import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';

interface PatientForm {
    [key: string]: string;
    patient_full_name: string;
    email: string;
    patient_phone: string;
    patient_date_of_birth: string;
}

export default function PatientCreate(): React.ReactElement {
    const { data, setData, post, processing, errors } = useForm<PatientForm>({
        patient_full_name: '',
        email: '',
        patient_phone: '',
        patient_date_of_birth: '',
    });

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post(route('patients.store'));
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Patients', href: '/patients' }, { title: 'Add Patient', href: '/patients/create' }]}>
            <Head title="Add Patient" />

            <div className="mx-auto max-w-3xl p-4 md:p-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Add Patient</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="patient_full_name">Full Name</Label>
                                <Input
                                    id="patient_full_name"
                                    value={data.patient_full_name}
                                    onChange={(event) => setData('patient_full_name', event.target.value)}
                                    placeholder="Full name"
                                    required
                                />
                                <InputError message={errors.patient_full_name} />
                            </div>

                            <div className="grid gap-5 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(event) => setData('email', event.target.value)}
                                        placeholder="patient@example.com"
                                    />
                                    <InputError message={errors.email} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="patient_phone">Contact Number</Label>
                                    <Input
                                        id="patient_phone"
                                        value={data.patient_phone}
                                        onChange={(event) => setData('patient_phone', event.target.value)}
                                        placeholder="+63..."
                                        required
                                    />
                                    <InputError message={errors.patient_phone} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="patient_date_of_birth">Date of Birth</Label>
                                <Input
                                    id="patient_date_of_birth"
                                    type="date"
                                    max={new Date().toISOString().split('T')[0]}
                                    value={data.patient_date_of_birth}
                                    onChange={(event) => setData('patient_date_of_birth', event.target.value)}
                                    required
                                />
                                <InputError message={errors.patient_date_of_birth} />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <Link href="/patients">
                                    <Button type="button" variant="outline">Cancel</Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving...' : 'Add Patient'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

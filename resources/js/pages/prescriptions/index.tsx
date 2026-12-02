import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Eye, Plus, Search, FileText, User, Stethoscope, Calendar, Pencil, Trash2, Printer } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import PaginationNav, { type Paginator } from '@/components/pagination-nav';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type PatientInfo = {
    id?: number;
    name?: string | null;
    patient_full_name?: string | null;
    email?: string | null;
    patient_phone?: string | null;
};

type DoctorInfo = {
    id?: number;
    name?: string | null;
    doctor_name?: string | null;
    doctor_specialty?: string | null;
};

type AppointmentInfo = {
    id?: number;
    consultation_date?: string | null;
    diagnosis_notes?: string | null;
    status?: string | null;
    patient?: PatientInfo | null;
    doctor?: DoctorInfo | null;
};

type PrescriptionRecord = {
    id: number;
    appointment_id?: number | null;
    prescribe_medicine_name?: string | null;
    prescribe_dosage?: string | null;
    prescribe_frequency?: string | null;
    prescribe_duration?: string | null;
    prescribe_instructions?: string | null;
    notes?: string | null;
    status?: string | null;
    created_at?: string | null;
    patient?: PatientInfo | null;
    doctor?: DoctorInfo | null;
    appointment?: AppointmentInfo | null;
    doctor_name?: string | null;
    doctor_specialty?: string | null;
    consultation_date?: string | null;
};

type PrescriptionsPageProps = {
    prescriptions?: Paginator<PrescriptionRecord> | PrescriptionRecord[];
    filters?: { search?: string };
};

type PrescriptionEditForm = {
    prescribe_medicine_name: string;
    prescribe_dosage: string;
    prescribe_frequency: string;
    prescribe_duration: string;
    prescribe_instructions: string;
    notes: string;
    status: 'completed' | 'pending' | 'cancelled';
};

function formatDateTime(value?: string | null): string {
    if (!value) return 'N/A';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;

    return parsed.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

function getPatientName(item: PrescriptionRecord): string {
    return (
        item.patient?.patient_full_name ??
        item.patient?.name ??
        item.appointment?.patient?.patient_full_name ??
        item.appointment?.patient?.name ??
        'N/A'
    );
}

function formatDoctorName(name?: string | null): string {
    const trimmedName = name?.trim();
    if (!trimmedName) return 'N/A';

    const nameWithoutPrefix = trimmedName
        .replace(/^(?:dr\.?|doctor)\s+/i, '')
        .trim();

    return `Dr. ${nameWithoutPrefix}`;
}

function getDoctorName(item: PrescriptionRecord): string {
    const doctorName =
        item.doctor_name ??
        item.doctor?.doctor_name ??
        item.doctor?.name ??
        item.appointment?.doctor?.doctor_name ??
        item.appointment?.doctor?.name ??
        null;

    return formatDoctorName(doctorName);
}

function getStatusBadgeClass(status?: string | null): string {
    const normalized = (status ?? 'active').toLowerCase();

    if (normalized === 'completed' || normalized === 'dispensed' || normalized === 'active') {
        return 'rounded-full border border-emerald-700/60 bg-emerald-950/60 px-2.5 py-0.5 text-xs font-medium text-emerald-400 hover:bg-emerald-950/60';
    }

    if (normalized === 'pending') {
        return 'rounded-full border border-amber-700/60 bg-amber-950/60 px-2.5 py-0.5 text-xs font-medium text-amber-400 hover:bg-amber-950/60';
    }

    return 'rounded-full border border-neutral-700 bg-neutral-900 px-2.5 py-0.5 text-xs font-medium text-neutral-300 hover:bg-neutral-900';
}

export default function PrescriptionsIndex({ prescriptions, filters }: PrescriptionsPageProps) {
    const [searchQuery, setSearchQuery] = useState(filters?.search ?? '');
    const [selectedPrescription, setSelectedPrescription] = useState<PrescriptionRecord | null>(null);
    const [editingPrescription, setEditingPrescription] = useState<PrescriptionRecord | null>(null);
    const didMount = useRef(false);

    const editForm = useForm<PrescriptionEditForm>({
        prescribe_medicine_name: '',
        prescribe_dosage: '',
        prescribe_frequency: '',
        prescribe_duration: '',
        prescribe_instructions: '',
        notes: '',
        status: 'pending',
    });

    const rows = useMemo<PrescriptionRecord[]>(() => {
        if (!prescriptions) return [];
        if (Array.isArray(prescriptions)) return prescriptions.slice(0, 10);
        return Array.isArray(prescriptions.data) ? prescriptions.data.slice(0, 10) : [];
    }, [prescriptions]);

    const filteredRows = rows;

    const openEdit = (item: PrescriptionRecord) => {
        setEditingPrescription(item);
        editForm.setData({
            prescribe_medicine_name: item.prescribe_medicine_name ?? '',
            prescribe_dosage: item.prescribe_dosage ?? '',
            prescribe_frequency: item.prescribe_frequency ?? '',
            prescribe_duration: item.prescribe_duration ?? '',
            prescribe_instructions: item.prescribe_instructions ?? item.notes ?? item.appointment?.diagnosis_notes ?? '',
            notes: item.notes ?? '',
            status: ((item.status ?? item.appointment?.status ?? 'pending').toLowerCase() === 'completed'
                ? 'completed'
                : (item.status ?? item.appointment?.status ?? 'pending').toLowerCase() === 'cancelled'
                    ? 'cancelled'
                    : 'pending'),
        });
        editForm.clearErrors();
    };

    const submitEdit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!editingPrescription) return;

        editForm.patch(`/prescriptions/${editingPrescription.id}`, {
            preserveScroll: true,
            preserveState: false,
            onSuccess: () => setEditingPrescription(null),
        });
    };

    const deletePrescription = (item: PrescriptionRecord) => {
        if (confirm(`Delete prescription #${item.id} for ${getPatientName(item)}?`)) {
            router.delete(`/prescriptions/${item.id}`, {
                preserveScroll: true,
                preserveState: false,
            });
        }
    };

    const selectedPatient =
        selectedPrescription?.patient ?? selectedPrescription?.appointment?.patient ?? null;
    const selectedDoctor =
        selectedPrescription?.doctor ?? selectedPrescription?.appointment?.doctor ?? null;
    const selectedConsultationDate =
        selectedPrescription?.consultation_date ??
        selectedPrescription?.appointment?.consultation_date ??
        selectedPrescription?.created_at;
    const selectedStatus =
        selectedPrescription?.status ?? selectedPrescription?.appointment?.status ?? 'Active';

    useEffect(() => {
        if (!didMount.current) {
            didMount.current = true;
            return;
        }

        if (searchQuery === (filters?.search ?? '')) return;

        const timeout = window.setTimeout(() => {
            router.get('/prescriptions', { search: searchQuery || undefined }, {
                preserveState: false,
                preserveScroll: true,
                replace: true,
            });
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [searchQuery, filters?.search]);

    return (
        <AppLayout>
            <Head title="Prescriptions" />

            <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Prescriptions
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Manage patient medications and view full prescription details.
                        </p>
                    </div>

                    <Link href="/prescriptions/create">
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" />
                            Add Prescription
                        </Button>
                    </Link>
                </div>

                <Card className="rounded-xl border-neutral-800 bg-[#0D0D0D] text-neutral-100 shadow-sm">
                    <CardHeader className="flex flex-col gap-4 space-y-0 pb-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="text-xl font-bold tracking-tight text-white">
                                Prescription Records
                            </CardTitle>
                            <CardDescription className="mt-1 text-sm text-neutral-400">
                                {filteredRows.length} record(s) found
                            </CardDescription>
                        </div>

                        <div className="relative w-full sm:w-72">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                            <Input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search patient name..."
                                className="h-10 rounded-lg border-neutral-800 bg-neutral-950 pl-9 text-sm text-neutral-100 placeholder:text-neutral-500 focus-visible:ring-neutral-700"
                            />
                        </div>
                    </CardHeader>

                    <CardContent>
                        <div className="overflow-x-auto rounded-lg border border-neutral-800">
                            <Table className="min-w-[820px]">
                                <TableHeader className="bg-neutral-950/90">
                                    <TableRow className="border-neutral-800 hover:bg-transparent">
                                        <TableHead className="w-14 text-neutral-400">No.</TableHead>
                                        <TableHead className="text-neutral-400">Patient</TableHead>
                                        <TableHead className="text-neutral-400">Doctor</TableHead>
                                        <TableHead className="text-neutral-400">Consultation Date</TableHead>
                                        <TableHead className="text-neutral-400">Medicine & Dosage</TableHead>
                                        <TableHead className="text-neutral-400">Status</TableHead>
                                        <TableHead className="text-right text-neutral-400">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody className="divide-y divide-neutral-800">
                                    {filteredRows.length > 0 ? (
                                        filteredRows.map((item, index) => {
                                            const statusText =
                                                item.status ?? item.appointment?.status ?? 'Active';

                                            return (
                                                <TableRow
                                                    key={item.id}
                                                    className="border-neutral-800 transition-colors hover:bg-neutral-900/60"
                                                >
                                                    <TableCell className="font-semibold text-white">
                                                        {index + 1}
                                                    </TableCell>
                                                    <TableCell className="font-medium text-neutral-100">
                                                        {getPatientName(item)}
                                                    </TableCell>
                                                    <TableCell className="text-neutral-300">
                                                        {getDoctorName(item)}
                                                    </TableCell>
                                                    <TableCell className="text-neutral-300">
                                                        {formatDateTime(
                                                            item.appointment?.consultation_date ??
                                                            item.created_at
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-neutral-300">
                                                        <div className="font-medium text-neutral-100">
                                                            {item.prescribe_medicine_name ?? 'N/A'}
                                                        </div>
                                                        {item.prescribe_dosage && (
                                                            <div className="text-xs text-neutral-400">
                                                                {item.prescribe_dosage}
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={getStatusBadgeClass(statusText)}>
                                                            {statusText.charAt(0).toUpperCase() +
                                                                statusText.slice(1)}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => setSelectedPrescription(item)}
                                                                className="h-8 gap-1.5 rounded-md border-neutral-800 bg-neutral-950 px-3 text-xs font-medium text-neutral-200 hover:bg-neutral-800 hover:text-white"
                                                            >
                                                                <Eye className="h-3.5 w-3.5" />View
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => openEdit(item)}
                                                                className="h-8 gap-1.5 border-neutral-800 px-3 text-xs text-neutral-200 hover:bg-neutral-800"
                                                            >
                                                                <Pencil className="h-3.5 w-3.5" />Edit
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => deletePrescription(item)}
                                                                className="h-8 gap-1.5 border-red-900/60 px-3 text-xs text-red-400 hover:bg-red-950"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />Delete
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    ) : (
                                        <TableRow className="border-neutral-800 hover:bg-transparent">
                                            <TableCell
                                                colSpan={7}
                                                className="h-28 text-center text-neutral-400"
                                            >
                                                No prescription records found.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                {!Array.isArray(prescriptions) && prescriptions && (
                    <PaginationNav paginator={prescriptions} />
                )}

                <Dialog
                    open={Boolean(selectedPrescription)}
                    onOpenChange={(open) => {
                        if (!open) setSelectedPrescription(null);
                    }}
                >
                    <DialogContent className="max-w-xl rounded-xl border-neutral-800 bg-[#0D0D0D] text-neutral-100">
                        <DialogHeader>
                            <div className="flex items-center justify-between gap-3 pr-6">
                                <DialogTitle className="text-lg font-semibold text-white">
                                    Prescription Details #{selectedPrescription?.id}
                                </DialogTitle>
                                <Badge className={getStatusBadgeClass(selectedStatus)}>
                                    {selectedStatus.charAt(0).toUpperCase() + selectedStatus.slice(1)}
                                </Badge>
                            </div>
                            <DialogDescription className="text-neutral-400">
                                Complete consultation, patient, and medication information.
                            </DialogDescription>
                        </DialogHeader>

                        {selectedPrescription && (
                            <div className="prescription-print-area space-y-4 py-2 text-sm">
                                <div className="grid grid-cols-1 gap-3 rounded-lg border border-neutral-800 bg-neutral-950/80 p-4 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-400">
                                            <User className="h-3.5 w-3.5" />
                                            Patient
                                        </div>
                                        <p className="font-medium text-white">
                                            {getPatientName(selectedPrescription)}
                                        </p>
                                        {selectedPatient?.email && (
                                            <p className="text-xs text-neutral-400">
                                                {selectedPatient.email}
                                            </p>
                                        )}
                                        {selectedPatient?.patient_phone && (
                                            <p className="text-xs text-neutral-400">
                                                {selectedPatient.patient_phone}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-400">
                                            <Stethoscope className="h-3.5 w-3.5" />
                                            Doctor
                                        </div>
                                        <p className="font-medium text-white">
                                            {getDoctorName(selectedPrescription)}
                                        </p>
                                        {(selectedPrescription.doctor_specialty ||
                                            selectedDoctor?.doctor_specialty) && (
                                                <p className="text-xs text-neutral-400">
                                                    {selectedPrescription.doctor_specialty ??
                                                        selectedDoctor?.doctor_specialty}
                                                </p>
                                            )}
                                    </div>
                                </div>

                                <div className="space-y-2 rounded-lg border border-neutral-800 bg-neutral-950/80 p-4">
                                    <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-400">
                                        <FileText className="h-3.5 w-3.5" />
                                        Medication & Dosage
                                    </div>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        <div>
                                            <span className="text-xs text-neutral-400">Medicine: </span>
                                            <span className="font-medium text-white">
                                                {selectedPrescription.prescribe_medicine_name ?? 'N/A'}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-xs text-neutral-400">Dosage: </span>
                                            <span className="font-medium text-white">
                                                {selectedPrescription.prescribe_dosage ?? 'N/A'}
                                            </span>
                                        </div>
                                        {selectedPrescription.prescribe_frequency && (
                                            <div>
                                                <span className="text-xs text-neutral-400">Frequency: </span>
                                                <span className="text-neutral-200">
                                                    {selectedPrescription.prescribe_frequency}
                                                </span>
                                            </div>
                                        )}
                                        {selectedPrescription.prescribe_duration && (
                                            <div>
                                                <span className="text-xs text-neutral-400">Duration: </span>
                                                <span className="text-neutral-200">
                                                    {selectedPrescription.prescribe_duration}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {(selectedPrescription.prescribe_instructions ||
                                        selectedPrescription.notes ||
                                        selectedPrescription.appointment?.diagnosis_notes) && (
                                            <div className="border-t border-neutral-800 pt-2.5">
                                                <span className="block text-xs text-neutral-400">
                                                    Instructions / Notes
                                                </span>
                                                <p className="mt-1 whitespace-pre-line text-neutral-200">
                                                    {selectedPrescription.prescribe_instructions ??
                                                        selectedPrescription.notes ??
                                                        selectedPrescription.appointment?.diagnosis_notes}
                                                </p>
                                            </div>
                                        )}
                                </div>

                                <div className="flex items-center gap-2 text-xs text-neutral-400">
                                    <Calendar className="h-3.5 w-3.5" />
                                    <span>
                                        Consultation / Issued Date: {formatDateTime(selectedConsultationDate)}
                                    </span>
                                </div>
                            </div>
                        )}

                        <DialogFooter className="gap-2 sm:justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => window.print()}
                                className="gap-2 border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800 hover:text-white"
                            >
                                <Printer className="h-4 w-4" />Print
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setSelectedPrescription(null)}
                                className="border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800 hover:text-white"
                            >
                                Close
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={Boolean(editingPrescription)} onOpenChange={(open) => { if (!open) setEditingPrescription(null); }}>
                    <DialogContent className="max-w-xl rounded-xl border-neutral-800 bg-[#0D0D0D] text-neutral-100">
                        <DialogHeader>
                            <DialogTitle>Edit Prescription #{editingPrescription?.id}</DialogTitle>
                            <DialogDescription className="text-neutral-400">Update medication details and prescription status.</DialogDescription>
                        </DialogHeader>

                        <form onSubmit={submitEdit} className="grid gap-4 py-2">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="medicine">Medicine</Label>
                                    <Input id="medicine" value={editForm.data.prescribe_medicine_name} onChange={(event) => editForm.setData('prescribe_medicine_name', event.target.value)} className="border-neutral-800 bg-neutral-950" />
                                    {editForm.errors.prescribe_medicine_name && <p className="text-xs text-red-400">{editForm.errors.prescribe_medicine_name}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="dosage">Dosage</Label>
                                    <Input id="dosage" value={editForm.data.prescribe_dosage} onChange={(event) => editForm.setData('prescribe_dosage', event.target.value)} className="border-neutral-800 bg-neutral-950" />
                                    {editForm.errors.prescribe_dosage && <p className="text-xs text-red-400">{editForm.errors.prescribe_dosage}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="frequency">Frequency</Label>
                                    <Input id="frequency" value={editForm.data.prescribe_frequency} onChange={(event) => editForm.setData('prescribe_frequency', event.target.value)} className="border-neutral-800 bg-neutral-950" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="duration">Duration</Label>
                                    <Input id="duration" value={editForm.data.prescribe_duration} onChange={(event) => editForm.setData('prescribe_duration', event.target.value)} className="border-neutral-800 bg-neutral-950" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="instructions">Instructions / Notes</Label>
                                <textarea
                                    id="instructions"
                                    value={editForm.data.prescribe_instructions}
                                    onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) => editForm.setData('prescribe_instructions', event.target.value)}
                                    className="min-h-24 w-full rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Status</Label>
                                <Select value={editForm.data.status} onValueChange={(value) => editForm.setData('status', value as PrescriptionEditForm['status'])}>
                                    <SelectTrigger className="border-neutral-800 bg-neutral-950"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setEditingPrescription(null)}>Cancel</Button>
                                <Button type="submit" disabled={editForm.processing}>{editForm.processing ? 'Saving...' : 'Save changes'}</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                <style>{`
                @media print {
                    body * { visibility: hidden !important; }
                    .prescription-print-area, .prescription-print-area * { visibility: visible !important; }
                    .prescription-print-area {
                        position: fixed;
                        inset: 0;
                        margin: 0;
                        padding: 24px;
                        background: white;
                        color: black;
                    }
                }
            `}</style>
            </div>
        </AppLayout>
    );
}
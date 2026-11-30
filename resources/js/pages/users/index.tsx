import React from 'react';
import { Head } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface UserRecord { id: number; name: string; email: string; created_at: string }
interface PageProps { users?: { data?: UserRecord[] } | UserRecord[] }

export default function UsersIndex({ users = [] }: PageProps): React.ReactElement {
    const rows = Array.isArray(users) ? users : users.data ?? [];

    return (
        <AppLayout breadcrumbs={[{ title: 'Users', href: '/users' }]}>
            <Head title="Users" />
            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-8">
                <div className="flex items-center gap-3"><ShieldCheck className="size-7 text-primary" /><h1 className="text-2xl font-bold">Users</h1></div>
                <Card><CardHeader><CardTitle>User Accounts</CardTitle></CardHeader><CardContent className="overflow-x-auto">
                    <Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Created</TableHead></TableRow></TableHeader>
                        <TableBody>{rows.length ? rows.map((user) => (
                            <TableRow key={user.id}><TableCell className="font-medium">{user.name}</TableCell><TableCell>{user.email}</TableCell><TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell></TableRow>
                        )) : <TableRow><TableCell colSpan={3} className="h-24 text-center text-muted-foreground">No users found.</TableCell></TableRow>}</TableBody>
                    </Table>
                </CardContent></Card>
            </div>
        </AppLayout>
    );
}

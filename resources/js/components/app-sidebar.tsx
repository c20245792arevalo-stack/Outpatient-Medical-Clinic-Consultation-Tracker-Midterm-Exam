import { NavUser } from '@/components/nav-user';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarGroup,
    SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { type NavItem, type NavGroup } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    ChevronRight,
    CreditCard,
    FileText,
    History,
    LayoutGrid,
    ShieldCheck,
    Stethoscope,
    Users,
    type LucideIcon,
} from 'lucide-react';

interface SidebarSubItem {
    title: string;
    href: string;
}

interface SidebarNavItem extends NavItem {
    href: string;
    subItems?: SidebarSubItem[];
}

interface SidebarNavGroup extends NavGroup {
    items: SidebarNavItem[];
}

const clinicNavGroups: SidebarNavGroup[] = [
    {
        title: 'Overview',
        items: [{ title: 'Dashboard', url: '/dashboard', href: '/dashboard', icon: LayoutGrid }],
    },
    {
        title: 'Clinical Operations',
        items: [
            {
                title: 'Appointments', url: '/appointments', href: '/appointments', icon: CalendarDays,
                subItems: [{ title: 'All Appointments', href: '/appointments' }, { title: 'New Appointment', href: '/appointments/create' }],
            },
            {
                title: 'Patients', url: '/patients', href: '/patients', icon: Users,
                subItems: [{ title: 'All Patients', href: '/patients' }, { title: 'Add Patient', href: '/patients/create' }],
            },
            {
                title: 'Doctors', url: '/doctors', href: '/doctors', icon: Stethoscope,
                subItems: [{ title: 'All Doctors', href: '/doctors' }, { title: 'Add Doctor', href: '/doctors/create' }],
            },
            {
                title: 'Prescriptions', url: '/prescriptions', href: '/prescriptions', icon: FileText,
                subItems: [{ title: 'All Prescriptions', href: '/prescriptions' }, { title: 'Create Prescription', href: '/prescriptions/create' }],
            },
            {
                title: 'Consultation History',
                url: '/consultations/history',
                href: '/consultations/history',
                icon: History,
            },
        ],
    },
    {
        title: 'Billing & Administration',
        items: [
            {
                title: 'Payments', url: '/payments', href: '/payments', icon: CreditCard,
                subItems: [{ title: 'All Payments', href: '/payments' }, { title: 'Record Payment', href: '/payments/create' }],
            },
            { title: 'Users', url: '/users', href: '/users', icon: ShieldCheck },
        ],
    },
];

export function AppSidebar(): React.ReactElement {
    const page = usePage();

    const isExactOrChildRoute = (href: string): boolean =>
        page.url === href || page.url.startsWith(`${href}/`);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                    <Stethoscope className="size-5" />
                                </div>
                                <div className="grid flex-1 text-left leading-tight">
                                    <span className="truncate font-semibold">Outpatient Medical Consultation Tracker</span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {clinicNavGroups.map((group: SidebarNavGroup) => (
                    <SidebarGroup key={group.title} className="px-2 py-0">
                        <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
                        <SidebarMenu>
                            {group.items.map((item: SidebarNavItem) => {
                                const Icon: LucideIcon | null | undefined = item.icon;
                                const hasSubItems = Boolean(item.subItems?.length);
                                const shouldExpand = hasSubItems && item.subItems!.some((subItem) => isExactOrChildRoute(subItem.href));

                                if (hasSubItems) {
                                    return (
                                        <Collapsible key={item.title} asChild defaultOpen={shouldExpand} className="group/collapsible">
                                            <SidebarMenuItem>
                                                <CollapsibleTrigger asChild>
                                                    <SidebarMenuButton isActive={isExactOrChildRoute(item.href)} tooltip={item.title}>
                                                        {Icon ? <Icon /> : null}
                                                        <span>{item.title}</span>
                                                        <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                                    </SidebarMenuButton>
                                                </CollapsibleTrigger>
                                                <CollapsibleContent>
                                                    <SidebarMenuSub>
                                                        {item.subItems!.map((subItem) => (
                                                            <SidebarMenuSubItem key={subItem.href}>
                                                                <SidebarMenuSubButton
                                                                    asChild
                                                                    isActive={isExactOrChildRoute(subItem.href)}
                                                                >
                                                                    <Link href={subItem.href} prefetch>
                                                                        <span>{subItem.title}</span>
                                                                    </Link>
                                                                </SidebarMenuSubButton>
                                                            </SidebarMenuSubItem>
                                                        ))}
                                                    </SidebarMenuSub>
                                                </CollapsibleContent>
                                            </SidebarMenuItem>
                                        </Collapsible>
                                    );
                                }

                                return (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton asChild isActive={isExactOrChildRoute(item.href)} tooltip={item.title}>
                                            <Link href={item.href} prefetch>
                                                {Icon ? <Icon /> : null}
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarGroup,
    SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { type NavItem, type NavGroup } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    CreditCard,
    FileText,
    LayoutGrid,
    ShieldCheck,
    Stethoscope,
    Users,
    type LucideIcon,
} from 'lucide-react';

interface SidebarNavItem extends NavItem {
    href: string;
}

interface SidebarNavGroup extends NavGroup {
    items: SidebarNavItem[];
}

const clinicNavGroups: SidebarNavGroup[] = [
    {
        title: 'Overview',
        items: [
            {
                title: 'Dashboard',
                url: '/dashboard',
                href: '/dashboard',
                icon: LayoutGrid,
            },
        ],
    },
    {
        title: 'Clinical Operations',
        items: [
            {
                title: 'Appointments',
                url: '/appointments',
                href: '/appointments',
                icon: CalendarDays,
            },
            {
                title: 'Patients',
                url: '/patients',
                href: '/patients',
                icon: Users,
            },
            {
                title: 'Doctors',
                url: '/doctors',
                href: '/doctors',
                icon: Stethoscope,
            },
            {
                title: 'Prescriptions',
                url: '/prescriptions',
                href: '/prescriptions',
                icon: FileText,
            },
        ],
    },
    {
        title: 'Billing & Administration',
        items: [
            {
                title: 'Payments',
                url: '/payments',
                href: '/payments',
                icon: CreditCard,
            },
            {
                title: 'Users',
                url: '/users',
                href: '/users',
                icon: ShieldCheck,
            },
        ],
    },
];

export function AppSidebar(): React.ReactElement {
    const page = usePage();

    const isActive = (item: SidebarNavItem): boolean => {
        if (item.href === '/dashboard') {
            return page.url === '/dashboard';
        }

        return page.url.startsWith(item.href);
    };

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

                                return (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={isActive(item)}
                                            tooltip={item.title}
                                        >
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
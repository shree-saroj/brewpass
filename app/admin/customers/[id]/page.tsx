import { requirePermission } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import CustomerDetailClient from "@/components/admin/CustomerDetailClient";

export default async function AdminCustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
    const customerId = resolvedParams.id;

    const admin = await requirePermission(undefined as any, "customers.view");
    if (!admin) redirect("/admin/customers");

    const customer = await prisma.customer.findUnique({
        where: { id: customerId },
        select: {
            id: true,
            name: true,
            phone: true,
            createdAt: true,
            shop: { select: { id: true, name: true, plan: true, themeColor: true, stampGoal: true } },
            stamps: { select: { id: true, redeemed: true, createdAt: true } },
        },
    });

    if (!customer) {
        return (
            <div className="rounded-2xl border border-white/5 bg-[#111009] p-5 text-white/70">
                Customer not found.
            </div>
        );
    }

    // Fetch the global CustomerAccount by phone to get the account ID for PIN reset
    const customerAccount = await prisma.customerAccount.findUnique({
        where: { phone: customer.phone },
        select: { id: true },
    });

    const activeStamps = customer.stamps.filter((stamp) => !stamp.redeemed).length;
    const totalStamps = customer.stamps.length;

    return (
        <div className="space-y-6">
            {/* Breadcrumb */}
            <Link
                href="/admin/customers"
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-white/50 hover:text-white transition"
            >
                ← Back to customers
            </Link>

            {/* Header */}
            <section className="rounded-2xl border border-white/5 bg-[#111009] p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <div className="text-xs uppercase tracking-[0.22em] text-[#b8935e]">Customer Profile</div>
                        <h1 className="mt-2 text-2xl font-bold text-white tracking-tight">
                            {customer.name || "Unnamed Customer"}
                        </h1>
                        <p className="mt-1.5 text-sm text-white/55">
                            Customer ID: <span className="font-mono text-xs">{customer.id}</span> · Registered {new Date(customer.createdAt).toLocaleString()}
                        </p>
                    </div>
                    {customerAccount && (
                        <CustomerDetailClient
                            customerName={customer.name || "Unnamed"}
                            customerPhone={customer.phone}
                            accountId={customerAccount.id}
                        />
                    )}
                </div>
            </section>

            {/* Stats Cards */}
            <section className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/5 bg-[#111009] p-5">
                    <div className="text-xs uppercase tracking-[0.2em] text-white/45">Phone Number</div>
                    <div className="mt-2 text-lg font-semibold text-white font-mono">{customer.phone}</div>
                </div>
                <div className="rounded-2xl border border-white/5 bg-[#111009] p-5">
                    <div className="text-xs uppercase tracking-[0.2em] text-white/45">Active Stamps</div>
                    <div className="mt-2 text-lg font-semibold text-green-400">{activeStamps}</div>
                </div>
                <div className="rounded-2xl border border-white/5 bg-[#111009] p-5">
                    <div className="text-xs uppercase tracking-[0.2em] text-white/45">Total Stamps Earned</div>
                    <div className="mt-2 text-lg font-semibold text-[#f7dca6]">{totalStamps}</div>
                </div>
            </section>

            {/* Primary Shop Details */}
            {customer.shop && (
                <section className="rounded-2xl border border-white/5 bg-[#111009] p-6 space-y-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/5 pb-4">
                        <div>
                            <div className="text-xs uppercase tracking-[0.22em] text-[#b8935e]">Primary Coffee Shop</div>
                            <h2 className="mt-1 text-xl font-bold text-white">{customer.shop.name}</h2>
                        </div>
                        <Link
                            href={`/admin/shops/${customer.shop.id}`}
                            className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-[#111009] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0f0f0d] hover:border-white/20 transition active:scale-[0.98]"
                        >
                            Manage Shop
                        </Link>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-xl border border-white/10 bg-[#111009] p-4">
                            <span className="text-[10px] uppercase tracking-wider text-white/40 block">Plan Level</span>
                            <span className="text-sm font-semibold text-white mt-1 block uppercase">{customer.shop.plan}</span>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-[#111009] p-4">
                            <span className="text-[10px] uppercase tracking-wider text-white/40 block">Loyalty Stamp Goal</span>
                            <span className="text-sm font-semibold text-white mt-1 block">{customer.shop.stampGoal} Stamps</span>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-[#111009] p-4">
                            <span className="text-[10px] uppercase tracking-wider text-white/40 block">Brand Theme Color</span>
                            <span className="text-sm font-semibold text-white mt-1 block font-mono">
                                {customer.shop.themeColor || "—"}
                            </span>
                        </div>
                    </div>
                </section>
            )}

            {/* Stamp Log History */}
            <section className="rounded-2xl border border-white/5 bg-[#111009] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <h3 className="text-lg font-semibold text-white">Stamp Audit Logs</h3>
                    <span className="text-xs text-white/45">{customer.stamps.length} stamps</span>
                </div>

                <div className="rounded-xl border border-white/5 bg-[#080707] overflow-hidden">
                    {customer.stamps.length === 0 ? (
                        <div className="py-8 text-center text-sm text-white/45">No stamps recorded for this customer.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full border-collapse text-left text-sm">
                                <thead className="text-xs uppercase tracking-[0.16em] text-white/40 bg-white/[0.01]">
                                    <tr>
                                        <th className="border-b border-white/5 px-4 py-3 font-semibold">Stamp ID</th>
                                        <th className="border-b border-white/5 px-4 py-3 font-semibold">Status</th>
                                        <th className="border-b border-white/5 px-4 py-3 font-semibold">Collected Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {customer.stamps.map((stamp) => (
                                        <tr key={stamp.id} className="border-b border-white/5 last:border-b-0 hover:bg-white/[0.01] transition">
                                            <td className="px-4 py-3 font-mono text-xs text-white/70">{stamp.id}</td>
                                            <td className="px-4 py-3">
                                                {stamp.redeemed ? (
                                                    <span className="inline-flex items-center rounded-full border border-white/10 bg-[#111009] px-2.5 py-0.5 text-[10px] font-semibold text-white/50">
                                                        Redeemed
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-green-200">
                                                        Active
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-white/60">
                                                {new Date(stamp.createdAt).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

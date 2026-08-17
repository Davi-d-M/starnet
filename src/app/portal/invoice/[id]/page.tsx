import db from "../../../../../db/drizzle";
import { payments, users, packages } from "../../../../../db/schema";
import { eq } from "drizzle-orm";
import { Wifi, Phone, Mail, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default async function InvoicePage({ params }: { params: { id: string } }) {
  const paymentId = parseInt(params.id);
  const [payment] = await db.select().from(payments).where(eq(payments.id, paymentId));

  if (!payment) return <div className="p-8 text-center">Invoice not found.</div>;

  const [user] = await db.select().from(users).where(eq(users.id, payment.userId));
  const [pkg] = await db.select().from(packages).where(eq(packages.id, user.packageId!));

  return (
    <div className="min-h-screen bg-white p-8 max-w-4xl mx-auto font-sans">
      <div className="flex justify-between items-start mb-12">
        <div>
          <div className="flex items-center gap-2 text-blue-600 font-black text-3xl mb-2">
            <Wifi size={32} />
            <span>STARLINK NET</span>
          </div>
          <p className="text-slate-500 text-sm">Fast & Reliable ISP Services</p>
        </div>
        <div className="text-right">
          <h1 className="text-4xl font-black text-slate-900 mb-1">INVOICE</h1>
          <p className="text-slate-500 font-mono text-sm">#{payment.transactionId}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-12">
        <div>
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Billed To</h3>
          <div className="space-y-1">
            <p className="font-bold text-slate-900 text-lg">{user.name}</p>
            <p className="text-slate-600 flex items-center gap-2">
              <Phone size={14} className="text-slate-400" />
              {user.phone}
            </p>
            <p className="text-slate-600 flex items-center gap-2">
              <Mail size={14} className="text-slate-400" />
              {user.email || 'N/A'}
            </p>
          </div>
        </div>
        <div className="text-right">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Payment Details</h3>
          <div className="space-y-1">
            <p className="text-slate-600">Date: <span className="text-slate-900 font-bold">{payment.paymentDate?.toLocaleDateString()}</span></p>
            <p className="text-slate-600">Method: <span className="text-slate-900 font-bold uppercase">M-Pesa</span></p>
            <p className="text-slate-600">Status: <Badge className="bg-green-100 text-green-700 border-green-200 ml-2">PAID</Badge></p>
          </div>
        </div>
      </div>

      <table className="w-full mb-12 border-collapse">
        <thead>
          <tr className="border-b-2 border-slate-900">
            <th className="text-left py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Description</th>
            <th className="text-right py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Qty</th>
            <th className="text-right py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Unit Price</th>
            <th className="text-right py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-slate-100">
            <td className="py-6">
              <p className="font-bold text-slate-900">{pkg.name} Internet Subscription</p>
              <p className="text-xs text-slate-500">Validity: 30 Days · Speed: {pkg.bandwidthLimit}</p>
            </td>
            <td className="text-right py-6 text-slate-900 font-medium">1</td>
            <td className="text-right py-6 text-slate-900 font-medium">Ksh {payment.amount}</td>
            <td className="text-right py-6 text-slate-900 font-bold">Ksh {payment.amount}</td>
          </tr>
        </tbody>
      </table>

      <div className="flex justify-end mb-24">
        <div className="w-64 space-y-3">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span>Ksh {payment.amount}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Tax (0%)</span>
            <span>Ksh 0.00</span>
          </div>
          <div className="flex justify-between border-t-2 border-slate-900 pt-3 text-2xl font-black text-slate-900">
            <span>TOTAL</span>
            <span>Ksh {payment.amount}</span>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-8 text-center">
        <p className="text-slate-400 text-xs mb-4">Thank you for choosing STARLINK NET for your connectivity needs.</p>
        <div className="flex justify-center gap-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">
          <span>Support: 0769345599</span>
          <span>Web: my-isp-portal.com</span>
        </div>
      </div>

      <div className="mt-12 no-print flex justify-center">
        <button
          onClick={() => window.print()}
          className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors"
        >
          Print or Save as PDF
        </button>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          .no-print { display: none !important; }
          body { padding: 0 !important; margin: 0 !important; }
        }
      `}} />
    </div>
  );
}

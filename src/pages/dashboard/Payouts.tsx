import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CalendarIcon, DollarSign, CreditCard, Clock, RefreshCw, Download, Eye } from "lucide-react";
import api from "@/lib/axios";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";

interface StripeBalance {
  available_balance: number;
  pending_balance: number;
  currency: string;
  upcoming_payouts: Array<{
    id: string;
    amount: number;
    currency: string;
    arrival_date: number;
    status: string;
    description: string;
  }>;
}

interface CustomerPayment {
  id: string;
  client_name: string;
  job_name: string;
  amount: number;
  payment_method: string;
  payment_status: string;
  payment_date: string;
  fees_amount: number;
  net_amount: number;
  receipt_email: string;
  notes: string;
}

export default function Payouts() {
  const [stripeBalance, setStripeBalance] = useState<StripeBalance | null>(null);
  const [payments, setPayments] = useState<CustomerPayment[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<CustomerPayment | null>(null);
  const [isBalanceLoading, setIsBalanceLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    if (user?.id) {
      fetchStripeBalance();
      fetchPayments();
    }
  }, [user?.id]);

  const fetchStripeBalance = async () => {
    setIsBalanceLoading(true);
    try {
      const response = await api.get("/payments/stripe-balance");
      setStripeBalance(response.data.data);
    } catch (error) {
      console.error("Error fetching Stripe balance:", error);
      toast({
        title: "Error",
        description: "Failed to fetch Stripe balance",
        variant: "destructive",
      });
    } finally {
      setIsBalanceLoading(false);
    }
  };

  const fetchPayments = async () => {
    try {
      const response = await api.get("/payments");
      setPayments(response.data.data || []);
    } catch (error) {
      console.error("Error fetching payments:", error);
      toast({
        title: "Error",
        description: "Failed to fetch payment history",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount: number, currency = "usd") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid": return "bg-green-100 text-green-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "processing": return "bg-blue-100 text-blue-800";
      case "failed": return "bg-red-100 text-red-800";
      case "refunded": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const filteredPayments = payments.filter(payment => {
    const matchesStatus = statusFilter === "all" || payment.payment_status === statusFilter;
    const matchesMethod = methodFilter === "all" || payment.payment_method === methodFilter;
    const matchesSearch = payment.client_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.job_name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesMethod && matchesSearch;
  });

  const calculateTotals = () => {
    const today = new Date();
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const todayTotal = payments
      .filter(p => p.payment_date && new Date(p.payment_date).toDateString() === new Date().toDateString())
      .reduce((sum, p) => sum + p.amount, 0);

    const weekTotal = payments
      .filter(p => p.payment_date && new Date(p.payment_date) >= startOfWeek)
      .reduce((sum, p) => sum + p.amount, 0);

    const monthTotal = payments
      .filter(p => p.payment_date && new Date(p.payment_date) >= startOfMonth)
      .reduce((sum, p) => sum + p.amount, 0);

    const pendingTotal = payments
      .filter(p => p.payment_status === "pending" || p.payment_status === "processing")
      .reduce((sum, p) => sum + p.amount, 0);

    return { todayTotal, weekTotal, monthTotal, pendingTotal };
  };

  const { todayTotal, weekTotal, monthTotal, pendingTotal } = calculateTotals();

  const exportPayments = () => {
    const csvContent = [
      ["Client Name", "Job Name", "Date Paid", "Amount", "Payment Method", "Status", "Fees", "Net Amount"],
      ...filteredPayments.map(payment => [
        payment.client_name || "",
        payment.job_name || "",
        payment.payment_date ? format(new Date(payment.payment_date), "yyyy-MM-dd") : "",
        formatCurrency(payment.amount),
        payment.payment_method || "",
        payment.payment_status || "",
        formatCurrency(payment.fees_amount),
        formatCurrency(payment.net_amount || payment.amount),
      ])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payments-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    // <div className="p-6 space-y-6">
    //   <div className="flex justify-between items-center">
    //     <h1 className="text-3xl font-bold">Customer Payouts</h1>
    //     <Button onClick={exportPayments} variant="outline">
    //       <Download className="w-4 h-4 mr-2" />
    //       Export CSV
    //     </Button>
    //   </div>

    //   {/* Summary Cards */}
    //   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    //     <Card>
    //       <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    //         <CardTitle className="text-sm font-medium">Today</CardTitle>
    //         <DollarSign className="h-4 w-4 text-muted-foreground" />
    //       </CardHeader>
    //       <CardContent>
    //         <div className="text-2xl font-bold">{formatCurrency(todayTotal)}</div>
    //       </CardContent>
    //     </Card>

    //     <Card>
    //       <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    //         <CardTitle className="text-sm font-medium">This Week</CardTitle>
    //         <CalendarIcon className="h-4 w-4 text-muted-foreground" />
    //       </CardHeader>
    //       <CardContent>
    //         <div className="text-2xl font-bold">{formatCurrency(weekTotal)}</div>
    //       </CardContent>
    //     </Card>

    //     <Card>
    //       <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    //         <CardTitle className="text-sm font-medium">This Month</CardTitle>
    //         <CreditCard className="h-4 w-4 text-muted-foreground" />
    //       </CardHeader>
    //       <CardContent>
    //         <div className="text-2xl font-bold">{formatCurrency(monthTotal)}</div>
    //       </CardContent>
    //     </Card>

    //     <Card>
    //       <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    //         <CardTitle className="text-sm font-medium">Pending</CardTitle>
    //         <Clock className="h-4 w-4 text-muted-foreground" />
    //       </CardHeader>
    //       <CardContent>
    //         <div className="text-2xl font-bold">{formatCurrency(pendingTotal)}</div>
    //       </CardContent>
    //     </Card>
    //   </div>

    //   {/* Stripe Balance Section */}
    //   <Card>
    //     <CardHeader className="flex flex-row items-center justify-between">
    //       <CardTitle>Stripe Balance</CardTitle>
    //       <Button
    //         onClick={fetchStripeBalance}
    //         variant="outline"
    //         size="sm"
    //         disabled={isBalanceLoading}
    //       >
    //         <RefreshCw className={`w-4 h-4 mr-2 ${isBalanceLoading ? 'animate-spin' : ''}`} />
    //         Refresh
    //       </Button>
    //     </CardHeader>
    //     <CardContent>
    //       {stripeBalance ? (
    //         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    //           <div className="text-center p-4 bg-green-50 rounded-lg">
    //             <div className="text-sm text-muted-foreground">Available Balance</div>
    //             <div className="text-2xl font-bold text-green-600">
    //               {formatCurrency(stripeBalance.available_balance, stripeBalance.currency)}
    //             </div>
    //           </div>
    //           <div className="text-center p-4 bg-yellow-50 rounded-lg">
    //             <div className="text-sm text-muted-foreground">Pending Balance</div>
    //             <div className="text-2xl font-bold text-yellow-600">
    //               {formatCurrency(stripeBalance.pending_balance, stripeBalance.currency)}
    //             </div>
    //           </div>
    //           <div className="text-center p-4 bg-blue-50 rounded-lg">
    //             <div className="text-sm text-muted-foreground">Next Payout</div>
    //             <div className="text-lg font-semibold">
    //               {stripeBalance.upcoming_payouts[0] ? (
    //                 <>
    //                   {formatCurrency(stripeBalance.upcoming_payouts[0].amount)}
    //                   <div className="text-sm text-muted-foreground">
    //                     {format(new Date(stripeBalance.upcoming_payouts[0].arrival_date * 1000), "MMM dd")}
    //                   </div>
    //                 </>
    //               ) : (
    //                 "No upcoming payouts"
    //               )}
    //             </div>
    //           </div>
    //         </div>
    //       ) : (
    //         <div className="text-center py-8 text-muted-foreground">
    //           Click refresh to load Stripe balance
    //         </div>
    //       )}
    //     </CardContent>
    //   </Card>

    //   {/* Filters */}
    //   <div className="flex flex-col md:flex-row gap-4">
    //     <Input
    //       placeholder="Search by client or job name..."
    //       value={searchTerm}
    //       onChange={(e) => setSearchTerm(e.target.value)}
    //       className="md:w-64"
    //     />
    //     <Select value={statusFilter} onValueChange={setStatusFilter}>
    //       <SelectTrigger className="md:w-48">
    //         <SelectValue placeholder="Filter by status" />
    //       </SelectTrigger>
    //       <SelectContent>
    //         <SelectItem value="all">All Statuses</SelectItem>
    //         <SelectItem value="paid">Paid</SelectItem>
    //         <SelectItem value="pending">Pending</SelectItem>
    //         <SelectItem value="processing">Processing</SelectItem>
    //         <SelectItem value="failed">Failed</SelectItem>
    //         <SelectItem value="refunded">Refunded</SelectItem>
    //       </SelectContent>
    //     </Select>
    //     <Select value={methodFilter} onValueChange={setMethodFilter}>
    //       <SelectTrigger className="md:w-48">
    //         <SelectValue placeholder="Filter by method" />
    //       </SelectTrigger>
    //       <SelectContent>
    //         <SelectItem value="all">All Methods</SelectItem>
    //         <SelectItem value="card">Card</SelectItem>
    //         <SelectItem value="ach">ACH</SelectItem>
    //         <SelectItem value="cash">Cash</SelectItem>
    //       </SelectContent>
    //     </Select>
    //   </div>

    //   {/* Payments Table */}
    //   <Card>
    //     <CardHeader>
    //       <CardTitle>Payment History</CardTitle>
    //     </CardHeader>
    //     <CardContent>
    //       <Table>
    //         <TableHeader>
    //           <TableRow>
    //             <TableHead>Client</TableHead>
    //             <TableHead>Job</TableHead>
    //             <TableHead>Date</TableHead>
    //             <TableHead>Amount</TableHead>
    //             <TableHead>Method</TableHead>
    //             <TableHead>Status</TableHead>
    //             <TableHead>Actions</TableHead>
    //           </TableRow>
    //         </TableHeader>
    //         <TableBody>
    //           {filteredPayments.map((payment) => (
    //             <TableRow key={payment.id}>
    //               <TableCell className="font-medium">{payment.client_name || "Unknown"}</TableCell>
    //               <TableCell>{payment.job_name || "N/A"}</TableCell>
    //               <TableCell>
    //                 {payment.payment_date ? format(new Date(payment.payment_date), "MMM dd, yyyy") : "N/A"}
    //               </TableCell>
    //               <TableCell className="font-semibold">{formatCurrency(payment.amount)}</TableCell>
    //               <TableCell className="capitalize">{payment.payment_method || "N/A"}</TableCell>
    //               <TableCell>
    //                 <Badge className={getStatusColor(payment.payment_status)}>
    //                   {payment.payment_status || "unknown"}
    //                 </Badge>
    //               </TableCell>
    //               <TableCell>
    //                 <Button
    //                   variant="outline"
    //                   size="sm"
    //                   onClick={() => setSelectedPayment(payment)}
    //                 >
    //                   <Eye className="w-4 h-4" />
    //                 </Button>
    //               </TableCell>
    //             </TableRow>
    //           ))}
    //         </TableBody>
    //       </Table>
    //       {filteredPayments.length === 0 && (
    //         <div className="text-center py-8 text-muted-foreground">
    //           No payments found
    //         </div>
    //       )}
    //     </CardContent>
    //   </Card>

    //   {/* Payment Detail Modal */}
    //   <Dialog open={!!selectedPayment} onOpenChange={() => setSelectedPayment(null)}>
    //     <DialogContent className="max-w-md">
    //       <DialogHeader>
    //         <DialogTitle>Payment Details</DialogTitle>
    //       </DialogHeader>
    //       {selectedPayment && (
    //         <div className="space-y-4">
    //           <div>
    //             <label className="text-sm font-medium text-muted-foreground">Client</label>
    //             <div className="font-semibold">{selectedPayment.client_name || "Unknown"}</div>
    //           </div>
    //           <div>
    //             <label className="text-sm font-medium text-muted-foreground">Job</label>
    //             <div>{selectedPayment.job_name || "N/A"}</div>
    //           </div>
    //           <div className="grid grid-cols-2 gap-4">
    //             <div>
    //               <label className="text-sm font-medium text-muted-foreground">Amount</label>
    //               <div className="font-semibold">{formatCurrency(selectedPayment.amount)}</div>
    //             </div>
    //             <div>
    //               <label className="text-sm font-medium text-muted-foreground">Fees</label>
    //               <div>{formatCurrency(selectedPayment.fees_amount)}</div>
    //             </div>
    //           </div>
    //           <div>
    //             <label className="text-sm font-medium text-muted-foreground">Net Amount</label>
    //             <div className="font-semibold text-green-600">
    //               {formatCurrency(selectedPayment.net_amount || selectedPayment.amount)}
    //             </div>
    //           </div>
    //           <div>
    //             <label className="text-sm font-medium text-muted-foreground">Payment Method</label>
    //             <div className="capitalize">{selectedPayment.payment_method || "N/A"}</div>
    //           </div>
    //           <div>
    //             <label className="text-sm font-medium text-muted-foreground">Status</label>
    //             <Badge className={getStatusColor(selectedPayment.payment_status)}>
    //               {selectedPayment.payment_status || "unknown"}
    //             </Badge>
    //           </div>
    //           {selectedPayment.notes && (
    //             <div>
    //               <label className="text-sm font-medium text-muted-foreground">Notes</label>
    //               <div className="text-sm">{selectedPayment.notes}</div>
    //             </div>
    //           )}
    //         </div>
    //       )}
    //     </DialogContent>
    //   </Dialog>
    // </div>

    <div className="flex-1 flex items-center justify-center min-h-[80vh] w-full">
      <div className="text-center p-8">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">Coming Soon</h2>
        <p className="text-xl text-gray-600">We're working on something awesome!</p>
      </div>
    </div>
  )
}

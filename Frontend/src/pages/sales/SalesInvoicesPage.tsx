import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Receipt,
  Search,
  Filter,
  Download,
  Printer,
  Eye,
  Edit,
  Trash2,
  Plus,
  Calendar,
  DollarSign,
  FileText
} from "lucide-react";

interface SalesInvoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone?: string;
  date: string;
  items: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'mixed';
  status: 'completed' | 'pending' | 'cancelled' | 'returned';
  cashierName: string;
}

// Mock data
const mockInvoices: SalesInvoice[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2024-001',
    customerName: 'أحمد محمد علي',
    customerPhone: '0501234567',
    date: '2024-01-15T10:30:00Z',
    items: 3,
    subtotal: 4500,
    discount: 225,
    tax: 641.25,
    total: 4916.25,
    paymentMethod: 'card',
    status: 'completed',
    cashierName: 'سارة أحمد'
  },
  {
    id: '2',
    invoiceNumber: 'INV-2024-002',
    customerName: 'فاطمة السعيد',
    customerPhone: '0507654321',
    date: '2024-01-15T11:45:00Z',
    items: 1,
    subtotal: 950,
    discount: 0,
    tax: 142.5,
    total: 1092.5,
    paymentMethod: 'cash',
    status: 'completed',
    cashierName: 'محمد خالد'
  },
  {
    id: '3',
    invoiceNumber: 'INV-2024-003',
    customerName: 'خالد عبدالله',
    date: '2024-01-15T14:20:00Z',
    items: 2,
    subtotal: 8500,
    discount: 850,
    tax: 1147.5,
    total: 8797.5,
    paymentMethod: 'mixed',
    status: 'pending',
    cashierName: 'نورا محمد'
  },
  {
    id: '4',
    invoiceNumber: 'INV-2024-004',
    customerName: 'منى الأحمد',
    customerPhone: '0551234567',
    date: '2024-01-14T16:15:00Z',
    items: 4,
    subtotal: 2800,
    discount: 140,
    tax: 399,
    total: 3059,
    paymentMethod: 'card',
    status: 'returned',
    cashierName: 'أمجد علي'
  },
];

export function SalesInvoicesPage() {
  const [invoices] = useState<SalesInvoice[]>(mockInvoices);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [selectedInvoice, setSelectedInvoice] = useState<SalesInvoice | null>(null);

  // Filter invoices
  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = 
      invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customerPhone?.includes(searchTerm) ||
      invoice.cashierName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    const matchesPayment = paymentFilter === 'all' || invoice.paymentMethod === paymentFilter;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  // Get status badge variant
  const getStatusBadge = (status: SalesInvoice['status']) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="bg-green-500">مكتملة</Badge>;
      case 'pending':
        return <Badge variant="secondary">معلقة</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">ملغية</Badge>;
      case 'returned':
        return <Badge variant="outline" className="text-orange-600 border-orange-600">مرتجعة</Badge>;
      default:
        return <Badge variant="outline">غير محدد</Badge>;
    }
  };

  // Get payment method text
  const getPaymentMethodText = (method: SalesInvoice['paymentMethod']) => {
    switch (method) {
      case 'cash':
        return 'نقدي';
      case 'card':
        return 'بطاقة';
      case 'mixed':
        return 'مختلط';
      default:
        return method;
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('ar-SA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">
            فواتير المبيعات
          </h1>
          <p className="text-muted-foreground">
            إدارة ومتابعة جميع فواتير المبيعات
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 ml-2" />
            تصدير إكسل
          </Button>
          <Button>
            <Plus className="h-4 w-4 ml-2" />
            فاتورة جديدة
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الفواتير</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{invoices.length}</div>
            <p className="text-xs text-muted-foreground">
              +{invoices.filter(i => i.status === 'completed').length} مكتملة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المبيعات اليوم</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {invoices
                .filter(i => i.status === 'completed')
                .reduce((sum, i) => sum + i.total, 0)
                .toLocaleString()} ر.س
            </div>
            <p className="text-xs text-muted-foreground">
              من {invoices.filter(i => i.status === 'completed').length} فاتورة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الفواتير المعلقة</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {invoices.filter(i => i.status === 'pending').length}
            </div>
            <p className="text-xs text-muted-foreground">
              تحتاج متابعة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المرتجعات</CardTitle>
            <Trash2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {invoices.filter(i => i.status === 'returned').length}
            </div>
            <p className="text-xs text-muted-foreground">
              فاتورة مرتجعة
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>البحث والتصفية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث برقم الفاتورة، العميل، أو الكاشير..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="حالة الفاتورة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="completed">مكتملة</SelectItem>
                <SelectItem value="pending">معلقة</SelectItem>
                <SelectItem value="cancelled">ملغية</SelectItem>
                <SelectItem value="returned">مرتجعة</SelectItem>
              </SelectContent>
            </Select>
            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="طريقة الدفع" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع طرق الدفع</SelectItem>
                <SelectItem value="cash">نقدي</SelectItem>
                <SelectItem value="card">بطاقة</SelectItem>
                <SelectItem value="mixed">مختلط</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الفواتير ({filteredInvoices.length})</CardTitle>
          <CardDescription>
            جميع فواتير المبيعات مع إمكانية البحث والتصفية
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>رقم الفاتورة</TableHead>
                  <TableHead>العميل</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>المنتجات</TableHead>
                  <TableHead>الإجمالي</TableHead>
                  <TableHead>طريقة الدفع</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الكاشير</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      لا توجد فواتير تطابق معايير البحث
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInvoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{invoice.customerName}</p>
                          {invoice.customerPhone && (
                            <p className="text-xs text-muted-foreground">{invoice.customerPhone}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(invoice.date)}</TableCell>
                      <TableCell>{invoice.items} منتج</TableCell>
                      <TableCell className="font-medium">{invoice.total.toLocaleString()} ر.س</TableCell>
                      <TableCell>{getPaymentMethodText(invoice.paymentMethod)}</TableCell>
                      <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                      <TableCell>{invoice.cashierName}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedInvoice(invoice)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>تفاصيل الفاتورة {selectedInvoice?.invoiceNumber}</DialogTitle>
                                <DialogDescription>
                                  عرض تفصيلي لبيانات الفاتورة
                                </DialogDescription>
                              </DialogHeader>
                              {selectedInvoice && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground">العميل</p>
                                      <p className="font-medium">{selectedInvoice.customerName}</p>
                                      {selectedInvoice.customerPhone && (
                                        <p className="text-sm text-muted-foreground">{selectedInvoice.customerPhone}</p>
                                      )}
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground">التاريخ</p>
                                      <p>{formatDate(selectedInvoice.date)}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground">الحالة</p>
                                      {getStatusBadge(selectedInvoice.status)}
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground">طريقة الدفع</p>
                                      <p>{getPaymentMethodText(selectedInvoice.paymentMethod)}</p>
                                    </div>
                                  </div>
                                  
                                  <div className="border rounded-lg p-4 space-y-2">
                                    <div className="flex justify-between">
                                      <span>المجموع الفرعي:</span>
                                      <span>{selectedInvoice.subtotal.toLocaleString()} ر.س</span>
                                    </div>
                                    {selectedInvoice.discount > 0 && (
                                      <div className="flex justify-between text-green-600">
                                        <span>الخصم:</span>
                                        <span>-{selectedInvoice.discount.toLocaleString()} ر.س</span>
                                      </div>
                                    )}
                                    <div className="flex justify-between">
                                      <span>ضريبة القيمة المضافة:</span>
                                      <span>{selectedInvoice.tax.toLocaleString()} ر.س</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-lg border-t pt-2">
                                      <span>الإجمالي:</span>
                                      <span className="text-primary">{selectedInvoice.total.toLocaleString()} ر.س</span>
                                    </div>
                                  </div>

                                  <div className="flex gap-2">
                                    <Button className="flex-1">
                                      <Printer className="h-4 w-4 ml-2" />
                                      طباعة الفاتورة
                                    </Button>
                                    <Button variant="outline" className="flex-1">
                                      <Download className="h-4 w-4 ml-2" />
                                      تحميل PDF
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          
                          <Button variant="ghost" size="sm">
                            <Printer className="h-4 w-4" />
                          </Button>
                          
                          {invoice.status === 'pending' && (
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
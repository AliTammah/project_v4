import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Store, Loader2, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface LoginForm {
  username: string;
  password: string;
}

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const { user, login, isLoading } = useAuth();
  const { toast } = useToast();

  const form = useForm<LoginForm>({
    defaultValues: {
      username: "",
      password: "",
    },
  });

  // Redirect if already logged in
  if (user && !isLoading) {
    const defaultRoute = user.roleName === 'Admin' ? '/dashboard' : '/pos';
    return <Navigate to={defaultRoute} replace />;
  }

  const onSubmit = async (data: LoginForm) => {
    setConnectionError(null);
    
    try {
      const result = await login(data.username, data.password);
      
      if (result.success) {
        toast({
          title: "تم تسجيل الدخول بنجاح",
          description: "مرحباً بك في نظام إدارة متجر الإلكترونيات",
        });
      } else {
        // Check if it's a connection error
        if (result.message?.includes('خطأ في الاتصال') || result.message?.includes('network')) {
          setConnectionError("لا يمكن الاتصال بالخادم. تأكد من تشغيل الباك اند على المنفذ الصحيح.");
        } else {
          toast({
            title: "خطأ في تسجيل الدخول",
            description: result.message || "يرجى التحقق من البيانات والمحاولة مرة أخرى",
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      setConnectionError("حدث خطأ غير متوقع. تأكد من تشغيل الباك اند والمحاولة مرة أخرى.");
    }
  };

  const fillDemoCredentials = (role: 'admin' | 'pos') => {
    if (role === 'admin') {
      form.setValue('username', 'admin');
      form.setValue('password', 'admin123');
    } else {
      form.setValue('username', 'pos');
      form.setValue('password', 'pos123');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/20 via-background to-secondary/20 p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow animate-pulse-glow">
              <Store className="h-8 w-8" />
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">
              متجر الإلكترونيات الذكي
            </h1>
            <p className="text-muted-foreground">
              نظام إدارة متقدم للمتاجر الإلكترونية
            </p>
          </div>
        </div>

        {/* Connection Error Alert */}
        {connectionError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {connectionError}
            </AlertDescription>
          </Alert>
        )}

        {/* Demo Credentials */}
        <div className="bg-muted/50 rounded-lg p-4 space-y-3">
          <h3 className="text-sm font-medium text-foreground">حسابات تجريبية:</h3>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fillDemoCredentials('admin')}
              className="flex-1 text-xs"
            >
              مدير النظام
              <Badge variant="secondary" className="mr-1 text-xs">Admin</Badge>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fillDemoCredentials('pos')}
              className="flex-1 text-xs"
            >
              نقاط البيع
              <Badge variant="secondary" className="mr-1 text-xs">POS</Badge>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            تأكد من تشغيل الباك اند على https://localhost:7001 أو http://localhost:5002
          </p>
        </div>

        {/* Login Form */}
        <Card className="border-border/50 shadow-soft animate-scale-in">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl font-bold">تسجيل الدخول</CardTitle>
            <CardDescription>
              أدخل بيانات الدخول للوصول إلى النظام
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  rules={{ 
                    required: "اسم المستخدم مطلوب",
                    minLength: { value: 3, message: "اسم المستخدم يجب أن يكون 3 أحرف على الأقل" }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>اسم المستخدم</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="أدخل اسم المستخدم"
                          {...field}
                          disabled={isLoading}
                          className="text-right"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="password"
                  rules={{ 
                    required: "كلمة المرور مطلوبة",
                    minLength: { value: 6, message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>كلمة المرور</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="أدخل كلمة المرور"
                            {...field}
                            disabled={isLoading}
                            className="text-right pl-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute left-0 top-0 h-full w-10 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                            disabled={isLoading}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full h-11 text-base font-medium"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      جاري تسجيل الدخول...
                    </>
                  ) : (
                    "تسجيل الدخول"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground">
          <p>© 2024 متجر الإلكترونيات الذكي. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </div>
  );
}
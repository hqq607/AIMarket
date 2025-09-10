"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { RocketIcon, ShieldCheckIcon, BadgeCheckIcon, LogOut, User, Link2, Sparkles } from "lucide-react";
import supabase from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mode, setMode] = useState("login");
  const [user, setUser] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  // 获取当前用户
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data?.user);
    };
    getUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    toast.success("已退出登录");
  };

  const handleAuth = async () => {
    if (!email || !password) {
      toast.warning("请填写完整信息");
      return;
    }

    if (mode === "register" && password !== confirmPassword) {
      toast.error("两次输入密码不一致");
      return;
    }

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          toast.error("邮箱或密码错误，请重试");
        } else if (error.message.includes("Email not confirmed")) {
          toast.error("邮箱未验证，请查收验证邮件");
        } else {
          toast.error(`登录失败: ${error.message}`);
        }
      } else {
        toast.success("登录成功！");
        const { data } = await supabase.auth.getUser();
        setUser(data?.user);
      }
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        if (error.message.includes("User already registered")) {
          toast.error("该邮箱已注册，请直接登录");
        } else {
          toast.error(`注册失败: ${error.message}`);
        }
      } else {
        toast.success("注册成功！请前往登录");
      }
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white text-gray-800">
      <header className="w-full py-4 px-6 flex items-center justify-between bg-white shadow relative z-10">
        <img src="/logo.png" alt="Logo" className="w-40 h-20" />

        <nav className="space-x-4 hidden md:flex">
          <a href="#features" className="text-sm hover:text-primary">产品特色</a>
          <a href="#generator" className="text-sm hover:text-primary">AI 生成器</a>
          <a href="#pricing" className="text-sm hover:text-primary">商用授权</a>
          <a href="#blog" className="text-sm hover:text-primary">博客</a>
        </nav>

        {/* 登录状态判断 */}
        {!user ? (
          <Dialog>
            <DialogTrigger asChild>
              <Button className="rounded-full px-6 py-2 font-semibold text-white">登录 / 注册</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg rounded-2xl border px-8 py-6">
              <DialogHeader className="text-center">
                <img src="/logo.png" className="mx-auto w-40 h-20" alt="logo" />
                <DialogTitle className="text-gray-500 text-lg font-light mt-2 text-center">
                  广告的设计神器
                </DialogTitle>
              </DialogHeader>

              <Tabs defaultValue="login" className="w-full mt-4" onValueChange={setMode}>
                <TabsList className="grid grid-cols-2 w-full mb-6 bg-transparent p-0 h-auto gap-4">
                  <TabsTrigger value="login" className="text-xl font-semibold">登录</TabsTrigger>
                  <TabsTrigger value="register" className="text-xl font-semibold">注册</TabsTrigger>
                </TabsList>
                <TabsContent value={mode}>
                  <div className="space-y-5">
                    <Input type="email" placeholder="请输入邮箱" className="h-12 text-base" value={email} onChange={(e) => setEmail(e.target.value)} />
                    <Input type="password" placeholder="请输入密码" className="h-12 text-base" value={password} onChange={(e) => setPassword(e.target.value)} />
                    {mode === "register" && (
                      <Input type="password" placeholder="请再次输入密码" className="h-12 text-base" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                    )}
                    <Button className="w-full bg-blue-500 hover:bg-blue-600 h-12 text-base font-semibold" onClick={handleAuth}>
                      {mode === "login" ? "提交登录" : "注册账号"}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
        ) : (
          <div className="relative">
            <img
              src={`https://api.dicebear.com/7.x/thumbs/svg?seed=${user.email}`}
              className="w-10 h-10 rounded-full cursor-pointer border border-gray-300"
              onClick={() => setMenuOpen(!menuOpen)}
            />
            {menuOpen && (
              <div className="absolute right-0 mt-3 w-56 bg-white border rounded-xl shadow-lg text-sm z-20">
                <div className="flex items-center space-x-2 px-4 py-4 border-b">
                  <img src={`https://api.dicebear.com/7.x/thumbs/svg?seed=${user.email}`} className="w-10 h-10 rounded-full" />
                  <div>
                    <div className="font-semibold">用户</div>
                    <div className="text-gray-400 text-xs">{user.email}</div>
                  </div>
                </div>
                <ul className="py-2">
                  <li className="px-4 py-2 flex items-center justify-between hover:bg-gray-50 cursor-pointer">
                    <span className="flex items-center gap-2"><Sparkles size={16}/> 我的 LOGO</span> <span className="text-gray-400 text-xs">2</span>
                  </li>
                  <li className="px-4 py-2 flex items-center gap-2 hover:bg-gray-50 cursor-pointer"><Link2 size={16}/> 合作推广</li>
                  <li className="px-4 py-2 flex items-center gap-2 text-red-500 hover:bg-red-50 cursor-pointer" onClick={handleLogout}><LogOut size={16}/> 退出</li>
                </ul>
              </div>
            )}
          </div>
        )}
      </header>

      {/* 页面介绍内容 */}
      <section className="text-center pt-20 pb-28 px-4 relative overflow-hidden">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">智能广告营销文案生成平台</h1>
        <p className="text-lg md:text-xl text-gray-600 mb-6 max-w-2xl mx-auto">
          人工智能帮你生成广告文案、爆款金句、节日营销语，一键生成，一键转发！
        </p>
        <Button size="lg" onClick={() => router.push("/generate/start")}>
          开始生成文案 ➜
        </Button>
      </section>

      {/* 特性卡片区域 */}
      <section id="features" className="grid grid-cols-1 md:grid-cols-3 gap-6 px-6 max-w-6xl mx-auto -mt-16">
        <Card>
          <CardContent className="flex flex-col items-center text-center py-10">
            <RocketIcon className="w-10 h-10 text-primary mb-4" />
            <h3 className="font-semibold text-lg mb-2">智能生成</h3>
            <p className="text-sm text-muted-foreground">输入关键词，AI 模型自动生成广告文案、营销标题、转化文案等内容。</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center text-center py-10">
            <ShieldCheckIcon className="w-10 h-10 text-primary mb-4" />
            <h3 className="font-semibold text-lg mb-2">专业输出</h3>
            <p className="text-sm text-muted-foreground">模板训练结合行业资料，打造可商用、可落地、可转化的高质量内容。</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center text-center py-10">
            <BadgeCheckIcon className="w-10 h-10 text-primary mb-4" />
            <h3 className="font-semibold text-lg mb-2">商用无忧</h3>
            <p className="text-sm text-muted-foreground">文案版权与字体均可授权使用，支持生成授权书与下载归档。</p>
          </CardContent>
        </Card>
      </section>

      <footer className="text-center text-sm text-gray-500 mt-20 py-10">
        爆文小智 © 2025 - 用 AI 成就你的营销创意
      </footer>
    </main>
  );
}

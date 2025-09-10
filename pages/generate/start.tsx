"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Home, Leaf, User, Camera, Newspaper, CupSoda, Baby, Shirt, FlaskConical, Tent, Dumbbell, Building2, Monitor, Stethoscope, Utensils, PiggyBank, Gamepad2, BookOpen, Car, PawPrint, MoreHorizontal } from "lucide-react";

export default function LogoStartPage() {
  const [step, setStep] = useState(0);
  const totalSteps = 3;

  // 活动信息状态
  const [companyName, setCompanyName] = useState("");
  const [campaignTitle, setCampaignTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [discount, setDiscount] = useState("");
  const [address, setAddress] = useState("");
  const [describe,setDescribe] = useState("")
  const [industry, setIndustry] = useState("");
  const [style, setStyle] = useState("");

    const styles = [
    "极简风",
    "创意手绘",
    "科技未来",
    "古典庄重",
    "年轻潮流",
    "商务正式",
    "可爱卡通",
    "自然清新"
    ];


  const industries = [
  { label: "建材家居", icon: <Home size={24} /> },
  { label: "农业环保", icon: <Leaf size={24} /> },
  { label: "丽人美发", icon: <User size={24} /> },
  { label: "影视摄影", icon: <Camera size={24} /> },
  { label: "文化传媒", icon: <Newspaper size={24} /> },
  { label: "酒水饮料", icon: <CupSoda size={24} /> },
  { label: "母婴亲子", icon: <Baby size={24} /> },
  { label: "服装首饰", icon: <Shirt size={24} /> },
  { label: "能源化工", icon: <FlaskConical size={24} /> },
  { label: "旅游户外", icon: <Tent size={24} /> },
  { label: "体育健身", icon: <Dumbbell size={24} /> },
  { label: "地产酒店", icon: <Building2 size={24} /> },
  { label: "IT科技", icon: <Monitor size={24} /> },
  { label: "医疗健康", icon: <Stethoscope size={24} /> },
  { label: "餐饮小吃", icon: <Utensils size={24} /> },
  { label: "金融财务", icon: <PiggyBank size={24} /> },
  { label: "休闲娱乐", icon: <Gamepad2 size={24} /> },
  { label: "学校教育", icon: <BookOpen size={24} /> },
  { label: "汽车运输", icon: <Car size={24} /> },
  { label: "宠物生活", icon: <PawPrint size={24} /> },
  { label: "其他行业", icon: <MoreHorizontal size={24} /> },
];

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 0) setStep(step - 1);
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-800">
      {/* Header */}
      <header className="w-full py-4 px-6 flex items-center justify-between bg-white shadow relative z-10">
        <img src="/logo.png" className="w-40 h-20" alt="logo" />
      </header>

      {/* Progress Bar */}
      {step > 0 && (
        <div className="w-full sticky top-[4.5rem] z-20 bg-white">
          <Progress value={(step / totalSteps) * 100} className="h-[3px] w-full" />
        </div>
      )}

      {/* Step Content */}
      <div className="max-w-5xl mx-auto mt-16 px-4">
        {/* Step 0 - 欢迎页 */}
        {step === 0 && (
          <div className="text-center py-32">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">👋 哈喽，</h1>
            <p className="text-lg md:text-2xl font-semibold mb-8">让我们 3 步打造您的个性 LOGO！</p>
            <Button
              size="lg"
              className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 text-lg rounded-full"
              onClick={nextStep}
            >
              开始 →
            </Button>
          </div>
        )}

        {/* Step 1 - 活动信息输入 */}
        {step === 1 && (
          <div>
            <h2 className="text-2xl font-bold mb-4">请填写您的活动信息</h2>
            <div className="grid grid-cols-2 md:grid-cols-2 gap-6">
              <Input
                className="h-14 text-lg w-full"
                placeholder="公司名称"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
              <Input
                className="h-14 text-lg w-full"
                placeholder="活动项目（如 贴膜特惠）"
                value={campaignTitle}
                onChange={(e) => setCampaignTitle(e.target.value)}
              />
              <Input
                className="h-14 text-lg w-full"   
                value={startDate}
                placeholder="活动开始时间"
                onChange={(e) => setStartDate(e.target.value)}
              />
              <Input
                className="h-14 text-lg w-full"
                value={endDate}
                placeholder="活动结束时间"
                onChange={(e) => setEndDate(e.target.value)}
              />
              <Input
                className="h-14 text-lg w-full"
                placeholder="优惠力度（如 满300减100）"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
              <Input
                className="h-14 text-lg w-full"
                placeholder="地址（如 北京市朝阳区XXX路）"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <Input
                className="h-14 text-lg w-full"
                placeholder="更多描述..."
                value={describe}
                onChange={(e) => setDescribe(e.target.value)}
              />
            </div>
            <div className="mt-10 flex justify-between">
              <Button variant="ghost" onClick={prevStep}>← 返回</Button>
              <Button onClick={nextStep}>继续 →</Button>
            </div>
          </div>
        )}

        {/* Step 2 - 选择行业 */}
        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold mb-4">请选择相关行业</h2>
            <p className="text-sm text-gray-500 mb-6">AI将根据行业推荐匹配风格和商标类型</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-10">
              {industries.map(({ label, icon }) => (
                <div
                    key={label}
                    onClick={() => setIndustry(label)}
                    className={`cursor-pointer border rounded-lg p-4 flex flex-col items-center justify-center gap-2 text-sm font-medium transition-all duration-150 ${
                    industry === label
                        ? "border-blue-500 text-blue-600 bg-blue-50"
                        : "hover:border-gray-400"
                    }`}
                >
                    <div className="text-gray-700">{icon}</div>
                    <div>{label}</div>
                </div>
                ))}

            </div>
            <div className="flex justify-between">
              <Button variant="ghost" onClick={prevStep}>← 返回</Button>
              <Button onClick={nextStep}>继续 →</Button>
            </div>
          </div>
        )}

        {/* Step 3 - 选择风格 */}
        {step === 3 && (
        <div>
            <h2 className="text-2xl font-bold mb-4">请选择您喜欢的风格</h2>
            <p className="text-sm text-gray-500 mb-6">AI 将根据您的风格偏好生成匹配的 LOGO 风格</p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-10">
            {styles.map((item) => (
                <div
                key={item}
                onClick={() => setStyle(item)}
                className={`cursor-pointer border rounded-lg p-6 text-center text-sm font-medium transition-all duration-150 ${
                    style === item
                    ? "border-blue-500 text-blue-600 bg-blue-50"
                    : "hover:border-gray-400"
                }`}
                >
                {item}
                </div>
            ))}
            </div>

            <div className="flex justify-between">
            <Button variant="ghost" onClick={prevStep}>← 返回</Button>
            <Button
                className="bg-green-600 text-white"
                onClick={() => {
                    const payload = {
                    companyName,
                    campaignTitle,
                    startDate,
                    endDate,
                    discount,
                    address,
                    describe,
                    industry,
                    style,
                    };

                    // 存入 localStorage
                    localStorage.setItem("pendingData", JSON.stringify(payload));

                    // 立即跳转
                    window.location.href = "/preview";
                }}
                >
                开始生成
                </Button>


            </div>
        </div>
        )}

      </div>
    </main>
  );
}

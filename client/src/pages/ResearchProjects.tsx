import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Play, BarChart3 } from "lucide-react";

export default function ResearchProjects() {
  const { user } = useAuth();
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    industry: "",
    keywords: "",
  });

  const { data: projects, isLoading, refetch } = trpc.research.listProjects.useQuery();
  const createMutation = trpc.research.createProject.useMutation({
    onSuccess: () => {
      setFormData({ title: "", description: "", industry: "", keywords: "" });
      setIsCreating(false);
      refetch();
    },
  });

  const handleCreate = async () => {
    if (!formData.title) return;
    
    await createMutation.mutateAsync({
      title: formData.title,
      description: formData.description,
      industry: formData.industry,
      keywords: formData.keywords ? formData.keywords.split(",").map(k => k.trim()) : [],
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "running":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "draft":
        return "草稿";
      case "running":
        return "运行中";
      case "completed":
        return "已完成";
      case "failed":
        return "失败";
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* 头部 */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">市场调研项目</h1>
            <p className="text-slate-600">基于多 Agent 协作的智能市场调研与报告生成系统</p>
          </div>
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                新建项目
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>创建新的研究项目</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">项目标题</label>
                  <Input
                    placeholder="例如：2024年电商市场趋势分析"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">项目描述</label>
                  <Textarea
                    placeholder="描述您的研究目标..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">行业</label>
                  <Input
                    placeholder="例如：电商、金融、医疗"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">关键词（逗号分隔）</label>
                  <Input
                    placeholder="例如：市场规模，竞争对手，用户行为"
                    value={formData.keywords}
                    onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                  />
                </div>
                <Button
                  onClick={handleCreate}
                  disabled={createMutation.isPending || !formData.title}
                  className="w-full"
                >
                  {createMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      创建中...
                    </>
                  ) : (
                    "创建项目"
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* 项目列表 */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : projects && projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card key={project.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-slate-900 flex-1">{project.title}</h3>
                    <Badge className={getStatusColor(project.status)}>
                      {getStatusLabel(project.status)}
                    </Badge>
                  </div>
                  
                  {project.description && (
                    <p className="text-sm text-slate-600 mb-4 line-clamp-2">{project.description}</p>
                  )}
                  
                  {project.industry && (
                    <p className="text-xs text-slate-500 mb-4">
                      <span className="font-semibold">行业：</span> {project.industry}
                    </p>
                  )}

                  {/* 进度条 */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-medium text-slate-600">进度</span>
                      <span className="text-xs font-bold text-slate-900">{project.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex gap-2">
                    {project.status === "draft" && (
                      <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700">
                        <Play className="w-3 h-3 mr-1" />
                        开始研究
                      </Button>
                    )}
                    {project.status === "completed" && (
                      <Button size="sm" className="flex-1 bg-purple-600 hover:bg-purple-700">
                        <BarChart3 className="w-3 h-3 mr-1" />
                        查看报告
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="flex-1">
                      详情
                    </Button>
                  </div>

                  {/* 时间戳 */}
                  <p className="text-xs text-slate-400 mt-4 text-center">
                    创建于 {new Date(project.createdAt).toLocaleDateString("zh-CN")}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <p className="text-slate-600 mb-4">还没有研究项目</p>
            <Button
              onClick={() => setIsCreating(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              创建第一个项目
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}

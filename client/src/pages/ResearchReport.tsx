import { useParams } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Download, Share2, BarChart3 } from "lucide-react";
import { Streamdown } from "streamdown";

export default function ResearchReport() {
  const { projectId } = useParams() as { projectId: string };
  const { user } = useAuth();

  const { data: project, isLoading: projectLoading } = trpc.research.getProject.useQuery({
    projectId: parseInt(projectId),
  });

  const { data: reports, isLoading: reportsLoading } = trpc.research.getReports.useQuery({
    projectId: parseInt(projectId),
  });

  const { data: agentLogs } = trpc.research.getAgentLogs.useQuery({
    projectId: parseInt(projectId),
  });

  const latestReport = reports?.[0];

  if (projectLoading || reportsLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-slate-600">项目不存在</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-4xl mx-auto">
        {/* 项目头部 */}
        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">{project.title}</h1>
              <p className="text-slate-600">{project.description}</p>
            </div>
            <Badge className="bg-blue-100 text-blue-800">
              {project.status === "completed" ? "已完成" : "进行中"}
            </Badge>
          </div>

          {/* 项目信息卡片 */}
          <Card className="p-6 mb-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-slate-600 mb-1">行业</p>
                <p className="font-semibold text-slate-900">{project.industry || "未指定"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-600 mb-1">状态</p>
                <p className="font-semibold text-slate-900">
                  {project.status === "completed" ? "已完成" : "进行中"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-600 mb-1">进度</p>
                <p className="font-semibold text-slate-900">{project.progress}%</p>
              </div>
              <div>
                <p className="text-xs text-slate-600 mb-1">创建时间</p>
                <p className="font-semibold text-slate-900">
                  {new Date(project.createdAt).toLocaleDateString("zh-CN")}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Agent 执行日志 */}
        {agentLogs && agentLogs.length > 0 && (
          <Card className="p-6 mb-8">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Agent 执行过程</h2>
            <div className="space-y-4">
              {agentLogs.map((log, index) => (
                <div key={log.id} className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                    <span className="text-sm font-bold text-blue-600">{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">{log.agentName}</p>
                    <p className="text-sm text-slate-600 mb-2">
                      类型: {log.agentType} | 状态: {log.status} | 耗时: {log.duration}ms
                    </p>
                    {log.output && (
                      <div className="bg-slate-50 p-3 rounded text-xs text-slate-600 max-h-32 overflow-y-auto">
                        <pre>{JSON.stringify(log.output, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* 报告内容 */}
        {latestReport ? (
          <div className="space-y-6">
            <Card className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900">市场调研报告</h2>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    下载
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share2 className="w-4 h-4 mr-2" />
                    分享
                  </Button>
                </div>
              </div>

              {/* 执行摘要 */}
              {latestReport.executive_summary && (
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-slate-900 mb-3">执行摘要</h3>
                  <Streamdown>{latestReport.executive_summary}</Streamdown>
                </div>
              )}

              {/* 市场概览 */}
              {latestReport.market_overview && (
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-slate-900 mb-3">市场概览</h3>
                  <Streamdown>{latestReport.market_overview}</Streamdown>
                </div>
              )}

              {/* 竞争分析 */}
              {latestReport.competitive_analysis && (
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-slate-900 mb-3">竞争分析</h3>
                  <Streamdown>{latestReport.competitive_analysis}</Streamdown>
                </div>
              )}

              {/* 趋势与洞察 */}
              {latestReport.trends_and_insights && (
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-slate-900 mb-3">趋势与洞察</h3>
                  <Streamdown>{latestReport.trends_and_insights}</Streamdown>
                </div>
              )}

              {/* 建议 */}
              {latestReport.recommendations && (
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-slate-900 mb-3">战略建议</h3>
                  <Streamdown>{latestReport.recommendations}</Streamdown>
                </div>
              )}

              {/* 报告元数据 */}
              <div className="border-t pt-6 mt-8">
                <p className="text-xs text-slate-500">
                  报告生成时间: {new Date(latestReport.generatedAt).toLocaleString("zh-CN")}
                  {latestReport.publishedAt && (
                    <> | 发布时间: {new Date(latestReport.publishedAt).toLocaleString("zh-CN")}</>
                  )}
                </p>
              </div>
            </Card>
          </div>
        ) : (
          <Card className="p-12 text-center">
            <BarChart3 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 mb-4">还没有生成报告</p>
            <p className="text-sm text-slate-500">请先执行研究项目</p>
          </Card>
        )}
      </div>
    </div>
  );
}

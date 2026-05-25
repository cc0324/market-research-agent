import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { 
  researchProjects, 
  dataSources, 
  rawData, 
  analysisResults, 
  reports, 
  agentLogs,
  InsertResearchProject,
  InsertDataSource,
  InsertRawData,
  InsertAnalysisResult,
  InsertReport,
  InsertAgentLog,
} from "../drizzle/schema";

/**
 * 创建研究项目
 */
export async function createResearchProject(data: InsertResearchProject) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(researchProjects).values(data);
  return result;
}

/**
 * 获取用户的研究项目列表
 */
export async function getUserResearchProjects(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(researchProjects)
    .where(eq(researchProjects.userId, userId));
}

/**
 * 获取研究项目详情
 */
export async function getResearchProject(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(researchProjects)
    .where(eq(researchProjects.id, projectId))
    .limit(1);

  return result[0];
}

/**
 * 更新研究项目
 */
export async function updateResearchProject(
  projectId: number,
  data: Partial<InsertResearchProject>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(researchProjects)
    .set(data)
    .where(eq(researchProjects.id, projectId));
}

/**
 * 创建数据源
 */
export async function createDataSource(data: InsertDataSource) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(dataSources).values(data);
}

/**
 * 获取项目的数据源列表
 */
export async function getProjectDataSources(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(dataSources)
    .where(eq(dataSources.projectId, projectId));
}

/**
 * 保存原始数据
 */
export async function saveRawData(data: InsertRawData) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(rawData).values(data);
}

/**
 * 获取项目的原始数据
 */
export async function getProjectRawData(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(rawData)
    .where(eq(rawData.projectId, projectId));
}

/**
 * 保存分析结果
 */
export async function saveAnalysisResult(data: InsertAnalysisResult) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(analysisResults).values(data);
}

/**
 * 获取项目的分析结果
 */
export async function getProjectAnalysisResults(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(analysisResults)
    .where(eq(analysisResults.projectId, projectId));
}

/**
 * 获取项目的报告
 */
export async function getProjectReports(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(reports)
    .where(eq(reports.projectId, projectId));
}

/**
 * 获取最新的项目报告
 */
export async function getLatestProjectReport(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(reports)
    .where(eq(reports.projectId, projectId))
    .orderBy((t) => t.createdAt)
    .limit(1);

  return result[0];
}

/**
 * 发布报告
 */
export async function publishReport(reportId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(reports)
    .set({
      status: "published",
      publishedAt: new Date(),
    })
    .where(eq(reports.id, reportId));
}

/**
 * 获取项目的 Agent 执行日志
 */
export async function getProjectAgentLogs(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(agentLogs)
    .where(eq(agentLogs.projectId, projectId));
}

/**
 * 获取项目的执行进度
 */
export async function getProjectProgress(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const project = await getResearchProject(projectId);
  if (!project) return null;

  const dataSourceCount = await db
    .select()
    .from(dataSources)
    .where(eq(dataSources.projectId, projectId));

  const rawDataCount = await db
    .select()
    .from(rawData)
    .where(eq(rawData.projectId, projectId));

  const analysisCount = await db
    .select()
    .from(analysisResults)
    .where(eq(analysisResults.projectId, projectId));

  const reportCount = await db
    .select()
    .from(reports)
    .where(eq(reports.projectId, projectId));

  return {
    projectId,
    status: project.status,
    progress: project.progress,
    dataSourceCount: dataSourceCount.length,
    rawDataCount: rawDataCount.length,
    analysisCount: analysisCount.length,
    reportCount: reportCount.length,
    startedAt: project.startedAt,
    completedAt: project.completedAt,
  };
}

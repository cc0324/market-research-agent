import { invokeLLM } from "./_core/llm";
import { getDb } from "./db";
import { researchProjects, dataSources, rawData, analysisResults, reports, agentLogs, agentCoordinationLogs } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

/**
 * Agent 类型
 */
export type AgentType = "retrieval" | "analysis" | "generation";

/**
 * Agent 执行结果
 */
export interface AgentExecutionResult {
  agentType: AgentType;
  agentName: string;
  status: "completed" | "failed";
  input: Record<string, any>;
  output: Record<string, any>;
  error?: string;
  duration: number;
}

/**
 * 信息检索 Agent
 * 负责从多个数据源收集信息
 */
export async function retrievalAgent(
  projectId: number,
  keywords: string[],
  dataSourcesToUse: number[]
): Promise<AgentExecutionResult> {
  const startTime = Date.now();
  const db = await getDb();

  try {
    // 模拟从 LLM 获取检索策略
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are a market research data retrieval specialist. Generate a comprehensive data retrieval strategy.",
        },
        {
          role: "user",
          content: `Please create a data retrieval strategy for the following keywords: ${keywords.join(", ")}. 
          Return a JSON object with retrieval tactics, search queries, and data source recommendations.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "retrieval_strategy",
          strict: true,
          schema: {
            type: "object",
            properties: {
              retrieval_tactics: {
                type: "array",
                items: { type: "string" },
                description: "List of retrieval tactics",
              },
              search_queries: {
                type: "array",
                items: { type: "string" },
                description: "Optimized search queries",
              },
              data_collection_plan: {
                type: "string",
                description: "Overall data collection plan",
              },
            },
            required: ["retrieval_tactics", "search_queries", "data_collection_plan"],
            additionalProperties: false,
          },
        },
      },
    });

    const strategyText = typeof response.choices[0].message.content === "string" 
      ? response.choices[0].message.content 
      : "";
    const strategy = JSON.parse(strategyText);

    // 模拟数据收集
    const collectedData = {
      total_sources: dataSourcesToUse.length,
      data_items_collected: Math.floor(Math.random() * 1000) + 100,
      retrieval_tactics: strategy.retrieval_tactics,
      search_queries: strategy.search_queries,
      data_collection_plan: strategy.data_collection_plan,
    };

    // 记录日志
    if (db) {
      await db.insert(agentLogs).values({
        projectId,
        agentType: "retrieval",
        agentName: "Information Retrieval Agent",
        status: "completed",
        input: { keywords, dataSourcesToUse },
        output: collectedData,
        duration: Date.now() - startTime,
      });
    }

    return {
      agentType: "retrieval",
      agentName: "Information Retrieval Agent",
      status: "completed",
      input: { keywords, dataSourcesToUse },
      output: collectedData,
      duration: Date.now() - startTime,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    if (db) {
      await db.insert(agentLogs).values({
        projectId,
        agentType: "retrieval",
        agentName: "Information Retrieval Agent",
        status: "failed",
        input: { keywords, dataSourcesToUse },
        output: {},
        error: errorMessage,
        duration: Date.now() - startTime,
      });
    }

    return {
      agentType: "retrieval",
      agentName: "Information Retrieval Agent",
      status: "failed",
      input: { keywords, dataSourcesToUse },
      output: {},
      error: errorMessage,
      duration: Date.now() - startTime,
    };
  }
}

/**
 * 数据分析 Agent
 * 负责分析收集到的数据
 */
export async function analysisAgent(
  projectId: number,
  collectedData: Record<string, any>
): Promise<AgentExecutionResult> {
  const startTime = Date.now();
  const db = await getDb();

  try {
    // 模拟从 LLM 进行数据分析
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are a market research data analyst. Analyze the collected data and provide insights.",
        },
        {
          role: "user",
          content: `Please analyze the following collected market data and provide key insights, trends, and competitive analysis:
          ${JSON.stringify(collectedData, null, 2)}
          
          Return a JSON object with sentiment analysis, trend analysis, keyword extraction, and competitor insights.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "analysis_results",
          strict: true,
          schema: {
            type: "object",
            properties: {
              sentiment_analysis: {
                type: "string",
                description: "Overall sentiment analysis",
              },
              trend_analysis: {
                type: "array",
                items: { type: "string" },
                description: "Key trends identified",
              },
              keyword_extraction: {
                type: "array",
                items: { type: "string" },
                description: "Important keywords",
              },
              competitor_insights: {
                type: "string",
                description: "Competitive landscape analysis",
              },
              market_opportunities: {
                type: "array",
                items: { type: "string" },
                description: "Identified market opportunities",
              },
            },
            required: ["sentiment_analysis", "trend_analysis", "keyword_extraction", "competitor_insights", "market_opportunities"],
            additionalProperties: false,
          },
        },
      },
    });

    const analysisText = typeof response.choices[0].message.content === "string" 
      ? response.choices[0].message.content 
      : "";
    const analysisResult = JSON.parse(analysisText);

    // 记录日志
    if (db) {
      await db.insert(agentLogs).values({
        projectId,
        agentType: "analysis",
        agentName: "Data Analysis Agent",
        status: "completed",
        input: collectedData,
        output: analysisResult,
        duration: Date.now() - startTime,
      });
    }

    return {
      agentType: "analysis",
      agentName: "Data Analysis Agent",
      status: "completed",
      input: collectedData,
      output: analysisResult,
      duration: Date.now() - startTime,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    if (db) {
      await db.insert(agentLogs).values({
        projectId,
        agentType: "analysis",
        agentName: "Data Analysis Agent",
        status: "failed",
        input: collectedData,
        output: {},
        error: errorMessage,
        duration: Date.now() - startTime,
      });
    }

    return {
      agentType: "analysis",
      agentName: "Data Analysis Agent",
      status: "failed",
      input: collectedData,
      output: {},
      error: errorMessage,
      duration: Date.now() - startTime,
    };
  }
}

/**
 * 报告生成 Agent
 * 负责生成最终的市场调研报告
 */
export async function reportGenerationAgent(
  projectId: number,
  analysisData: Record<string, any>,
  projectTitle: string
): Promise<AgentExecutionResult> {
  const startTime = Date.now();
  const db = await getDb();

  try {
    // 模拟从 LLM 生成报告
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are a professional market research report writer. Generate a comprehensive market research report.",
        },
        {
          role: "user",
          content: `Please generate a professional market research report for "${projectTitle}" based on the following analysis:
          ${JSON.stringify(analysisData, null, 2)}
          
          Return a JSON object with executive_summary, market_overview, competitive_analysis, trends_and_insights, and recommendations sections.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "market_report",
          strict: true,
          schema: {
            type: "object",
            properties: {
              executive_summary: {
                type: "string",
                description: "Executive summary of the report",
              },
              market_overview: {
                type: "string",
                description: "Market overview and size",
              },
              competitive_analysis: {
                type: "string",
                description: "Competitive landscape analysis",
              },
              trends_and_insights: {
                type: "string",
                description: "Key trends and insights",
              },
              recommendations: {
                type: "string",
                description: "Strategic recommendations",
              },
              key_metrics: {
                type: "object",
                description: "Key metrics and statistics",
              },
            },
            required: ["executive_summary", "market_overview", "competitive_analysis", "trends_and_insights", "recommendations"],
            additionalProperties: false,
          },
        },
      },
    });

    const reportText = typeof response.choices[0].message.content === "string" 
      ? response.choices[0].message.content 
      : "";
    const reportContent = JSON.parse(reportText);

    // 保存报告到数据库
    if (db) {
      await db.insert(reports).values({
        projectId,
        title: `Market Research Report: ${projectTitle}`,
        executive_summary: reportContent.executive_summary,
        market_overview: reportContent.market_overview,
        competitive_analysis: reportContent.competitive_analysis,
        trends_and_insights: reportContent.trends_and_insights,
        recommendations: reportContent.recommendations,
        charts: JSON.stringify(reportContent.key_metrics || {}),
        status: "draft",
      });

      await db.insert(agentLogs).values({
        projectId,
        agentType: "generation",
        agentName: "Report Generation Agent",
        status: "completed",
        input: analysisData,
        output: reportContent,
        duration: Date.now() - startTime,
      });
    }

    return {
      agentType: "generation",
      agentName: "Report Generation Agent",
      status: "completed",
      input: analysisData,
      output: reportContent,
      duration: Date.now() - startTime,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    if (db) {
      await db.insert(agentLogs).values({
        projectId,
        agentType: "generation",
        agentName: "Report Generation Agent",
        status: "failed",
        input: analysisData,
        output: {},
        error: errorMessage,
        duration: Date.now() - startTime,
      });
    }

    return {
      agentType: "generation",
      agentName: "Report Generation Agent",
      status: "failed",
      input: analysisData,
      output: {},
      error: errorMessage,
      duration: Date.now() - startTime,
    };
  }
}

/**
 * Agent 协调器
 * 协调三个 Agent 的执行流程
 */
export async function coordinateAgents(
  projectId: number,
  keywords: string[],
  dataSourcesToUse: number[],
  projectTitle: string
): Promise<{
  coordinationId: string;
  status: "completed" | "failed";
  results: AgentExecutionResult[];
  totalDuration: number;
  error?: string;
}> {
  const startTime = Date.now();
  const coordinationId = `coord-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const db = await getDb();
  const results: AgentExecutionResult[] = [];

  try {
    // 步骤 1: 执行信息检索 Agent
    const retrievalResult = await retrievalAgent(projectId, keywords, dataSourcesToUse);
    results.push(retrievalResult);

    if (retrievalResult.status === "failed") {
      throw new Error(`Retrieval Agent failed: ${retrievalResult.error}`);
    }

    // 步骤 2: 执行数据分析 Agent
    const analysisResult = await analysisAgent(projectId, retrievalResult.output);
    results.push(analysisResult);

    if (analysisResult.status === "failed") {
      throw new Error(`Analysis Agent failed: ${analysisResult.error}`);
    }

    // 步骤 3: 执行报告生成 Agent
    const reportResult = await reportGenerationAgent(projectId, analysisResult.output, projectTitle);
    results.push(reportResult);

    if (reportResult.status === "failed") {
      throw new Error(`Report Generation Agent failed: ${reportResult.error}`);
    }

    // 记录协调日志
    if (db) {
      await db.insert(agentCoordinationLogs).values({
        projectId,
        coordinationId,
        agentLogs: JSON.stringify(results.map((r) => r.agentName)),
        status: "completed",
        result: JSON.stringify({
          retrieval: retrievalResult.output,
          analysis: analysisResult.output,
          report: reportResult.output,
        }),
        duration: Date.now() - startTime,
      });
    }

    return {
      coordinationId,
      status: "completed",
      results,
      totalDuration: Date.now() - startTime,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    if (db) {
      await db.insert(agentCoordinationLogs).values({
        projectId,
        coordinationId,
        agentLogs: JSON.stringify(results.map((r) => r.agentName)),
        status: "failed",
        error: errorMessage,
        duration: Date.now() - startTime,
      });
    }

    return {
      coordinationId,
      status: "failed",
      results,
      totalDuration: Date.now() - startTime,
      error: errorMessage,
    };
  }
}

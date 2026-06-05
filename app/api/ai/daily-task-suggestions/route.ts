import { NextResponse } from "next/server";
import type { Category, Priority, Task } from "@/types";
import { toDateTimeInputValue } from "@/utils/date";

type RequestBody = {
  tasks?: Pick<Task, "title" | "description" | "priority" | "dueDate" | "completed" | "status" | "categoryName">[];
  categories?: Pick<Category, "name">[];
};

type ResponseContentItem = {
  text?: unknown;
};

type ResponseOutputItem = {
  content?: unknown;
};

const suggestionSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    suggestions: {
      type: "array",
      minItems: 3,
      maxItems: 6,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          categoryName: { type: "string" },
          priority: { type: "string", enum: ["High", "Medium", "Low"] },
          dueDate: { type: "string" },
          reason: { type: "string" }
        },
        required: ["title", "description", "categoryName", "priority", "dueDate", "reason"]
      }
    }
  },
  required: ["suggestions"]
};

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        code: "OPENAI_NOT_CONFIGURED",
        error: "OpenAI suggestions are not configured. Add OPENAI_API_KEY to .env.local to enable AI-generated suggestions."
      },
      { status: 503 }
    );
  }

  const body = (await request.json()) as RequestBody;
  const tasks = (body.tasks ?? []).slice(0, 80);
  const categories = (body.categories ?? []).map((category) => category.name).filter(Boolean);
  const today = toDateTimeInputValue(new Date());

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: process.env.OPENAI_DAILY_TASK_MODEL ?? "gpt-4o-mini",
      input: [
        {
          role: "system",
          content:
            "You are a productivity planning assistant. Suggest practical daily tasks from the user's task history. Avoid duplicates, keep tasks concrete, and use only categories from the provided list when possible."
        },
        {
          role: "user",
          content: JSON.stringify({
            today,
            categories,
            taskHistory: tasks,
            instruction:
              "Return 3 to 6 daily task suggestions. dueDate must be a datetime-local string like YYYY-MM-DDTHH:mm. Balance overdue recovery, high-priority work, and realistic daily planning."
          })
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "daily_task_suggestions",
          strict: true,
          schema: suggestionSchema
        }
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    return NextResponse.json(
      { error: `OpenAI request failed: ${errorText}` },
      { status: response.status }
    );
  }

  const data = await response.json();
  const outputText = extractOutputText(data);

  if (!outputText) {
    return NextResponse.json({ error: "OpenAI response did not include suggestions." }, { status: 500 });
  }

  const parsed = JSON.parse(outputText) as {
    suggestions: Array<{
      title: string;
      description: string;
      categoryName: string;
      priority: Priority;
      dueDate: string;
      reason: string;
    }>;
  };

  return NextResponse.json(parsed);
}

function extractOutputText(data: unknown) {
  if (typeof data !== "object" || data === null) return "";
  if ("output_text" in data && typeof data.output_text === "string") return data.output_text;

  const output: ResponseOutputItem[] =
    "output" in data && Array.isArray(data.output) ? data.output : [];

  return output
    .flatMap((item) => {
      if (typeof item !== "object" || item === null || !("content" in item) || !Array.isArray(item.content)) {
        return [];
      }

      return (item.content as ResponseContentItem[]).map((contentItem) => {
        if (typeof contentItem !== "object" || contentItem === null) return "";
        if ("text" in contentItem && typeof contentItem.text === "string") return contentItem.text;
        return "";
      });
    })
    .join("");
}

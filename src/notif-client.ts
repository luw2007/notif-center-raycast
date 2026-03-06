import { getPreferenceValues } from "@raycast/api";
import { execSync } from "child_process";
import { homedir } from "os";
import { join } from "path";

export interface Preferences {
  notifPath: string;
  autoOpenSingleNotification: boolean;
  alwaysOpenFirstNotification: boolean;
  keywords: string;
}

export interface NormalizedPreferences {
  notifPath: string;
  autoOpenSingleNotification: boolean;
  alwaysOpenLatestNotification: boolean;
  keywords: string;
}

export function getNormalizedPreferences(): NormalizedPreferences {
  const raw = getPreferenceValues<Preferences>();
  return {
    notifPath: raw.notifPath,
    autoOpenSingleNotification: raw.autoOpenSingleNotification,
    alwaysOpenLatestNotification: raw.alwaysOpenFirstNotification,
    keywords: raw.keywords,
  };
}

export interface NotificationItem {
  id: number;
  app: string;
  title: string;
  body: string;
  raw: string;
  isGroup: boolean;
}

export type NotificationAction = "click" | "dismiss" | "expand" | "collapse";

function getNotifPath(): string {
  const { notifPath } = getPreferenceValues<Preferences>();
  const raw = typeof notifPath === "string" ? notifPath.trim() : "";
  const path = raw || "notif";

  if (path.startsWith("~/")) {
    return join(homedir(), path.slice(2));
  }

  return path;
}

function getEnvPath(): string {
  const userBinPath = join(homedir(), "bin");
  return `/usr/local/bin:/opt/homebrew/bin:${userBinPath}:${process.env.PATH}`;
}

interface ParsedNotificationParts {
  app: string;
  title: string;
  body: string;
}

function parseNotificationContent(content: string): ParsedNotificationParts {
  const colonMatch = content.match(/^(\S+)\s+(.+?):\s*(.*)$/);
  if (colonMatch) {
    const [, app, title, body = ""] = colonMatch;
    return { app, title, body };
  }

  const dashMatch = content.match(/^(\S+)\s+(.+?)\s*[—–]\s*(.*)$/);
  if (dashMatch) {
    const [, app, title, body = ""] = dashMatch;
    return { app, title, body };
  }

  const parts = content.split(/\s+/);
  return {
    app: parts[0] || "",
    title: parts.slice(1).join(" "),
    body: "",
  };
}

function parseNotificationLine(line: string): NotificationItem | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const idMatch = trimmed.match(/^\[(\d+)\]\s+(.+)$/);
  if (!idMatch) return null;

  const id = parseInt(idMatch[1], 10);
  const content = idMatch[2];
  const isGroup = content.startsWith("▶") || content.includes("notifications)");

  const { app, title, body } = parseNotificationContent(content);

  return { id, app, title, body, raw: content, isGroup };
}

function parseNotifications(output: string): NotificationItem[] {
  if (!output?.trim()) return [];

  return output
    .trim()
    .split("\n")
    .map(parseNotificationLine)
    .filter((item): item is NotificationItem => item !== null);
}

interface ExecOptions {
  encoding: BufferEncoding;
  timeout: number;
  env: NodeJS.ProcessEnv;
}

const LIST_EXEC_TIMEOUT_MS = 2500;
const ACTION_EXEC_TIMEOUT_MS = 5000;

function createExecOptions(timeout: number): ExecOptions {
  return {
    encoding: "utf-8",
    timeout,
    env: { ...process.env, PATH: getEnvPath() },
  };
}

function normalizeExecErrorText(error: unknown): string {
  if (!(error instanceof Error)) return "";
  const stderr =
    typeof (error as { stderr?: unknown }).stderr === "string"
      ? (error as { stderr: string }).stderr
      : "";
  return `${error.message}\n${stderr}`.toLowerCase();
}

function isIgnorableListError(error: unknown): boolean {
  const text = normalizeExecErrorText(error);
  if (!text) return false;
  return (
    text.includes("execution timed out") ||
    text.includes("timed out") ||
    text.includes("element not found: hosting view group under window")
  );
}

export function listNotifications(): NotificationItem[] {
  const bin = getNotifPath();
  try {
    const output = execSync(
      `${bin} list`,
      createExecOptions(LIST_EXEC_TIMEOUT_MS),
    );
    return parseNotifications(output);
  } catch (error: unknown) {
    if (isIgnorableListError(error)) {
      return [];
    }
    throw error;
  }
}

export function runNotifCommand(action: NotificationAction, id: number): void {
  const bin = getNotifPath();
  execSync(`${bin} ${action} ${id}`, createExecOptions(ACTION_EXEC_TIMEOUT_MS));
}

export function parseKeywords(keywordsStr: string): string[] {
  if (!keywordsStr?.trim()) return [];
  return keywordsStr
    .split(",")
    .map((keyword) => keyword.trim())
    .filter((keyword) => keyword.length > 0);
}

export function filterNotificationsByKeywords(
  notifications: NotificationItem[],
  keywords: string[],
): NotificationItem[] {
  if (keywords.length === 0) return notifications;

  return notifications.filter((notification) => {
    const searchText =
      `${notification.app} ${notification.title} ${notification.body}`.toLowerCase();
    return keywords.some((keyword) =>
      searchText.includes(keyword.toLowerCase()),
    );
  });
}

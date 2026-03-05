import { confirmAlert, Alert, showHUD, environment } from "@raycast/api";
import {
  NotificationItem,
  listNotifications,
  runNotifCommand,
} from "./notif-client";

const AUTO_CLICK_TIMEOUT_MS = 3000;
const MAX_ALERT_MESSAGE_LENGTH = 200;

let lastNotificationIds = new Set<number>();
let isFirstRun = true;

function getNotifications(): NotificationItem[] {
  try {
    return listNotifications();
  } catch (error: unknown) {
    console.error("[ERROR] Failed to get notifications:", error);
    return [];
  }
}

async function clickNotification(notificationId: number): Promise<void> {
  try {
    console.log(`[DEBUG] Clicking notification #${notificationId}`);
    runNotifCommand("click", notificationId);
    await showHUD(`✅ Opened notification #${notificationId}`);
  } catch (error: unknown) {
    console.error(
      `[ERROR] Failed to click notification #${notificationId}:`,
      error,
    );
    await showHUD(`❌ Failed to open notification`);
  }
}

function formatAlertMessage(notification: NotificationItem): string {
  const fullMessage = `${notification.title}\n${notification.body}`;
  return fullMessage.substring(0, MAX_ALERT_MESSAGE_LENGTH);
}

async function handleNewNotification(
  notification: NotificationItem,
): Promise<void> {
  const alertTitle = `New notification: ${notification.app}`;
  const alertMessage = formatAlertMessage(notification);

  console.log(
    `[INFO] New notification detected: ${notification.app} - ${notification.title}`,
  );

  let autoConfirmed = false;

  const autoClickTimer = setTimeout(async () => {
    autoConfirmed = true;
    console.log(`[INFO] Auto-confirming after ${AUTO_CLICK_TIMEOUT_MS}ms`);
    await clickNotification(notification.id);
  }, AUTO_CLICK_TIMEOUT_MS);

  try {
    const userConfirmed = await confirmAlert({
      title: alertTitle,
      message: alertMessage,
      primaryAction: {
        title: "Open Now",
        style: Alert.ActionStyle.Default,
      },
      dismissAction: {
        title: "Dismiss",
        style: Alert.ActionStyle.Cancel,
      },
    });

    clearTimeout(autoClickTimer);

    if (!autoConfirmed) {
      if (userConfirmed) {
        await clickNotification(notification.id);
      } else {
        console.log("[INFO] User dismissed the notification");
      }
    }
  } catch (error: unknown) {
    clearTimeout(autoClickTimer);
    console.error("[ERROR] Error showing alert:", error);
  }
}

function findNewNotifications(
  current: NotificationItem[],
  previous: Set<number>,
): NotificationItem[] {
  return current.filter((notification) => !previous.has(notification.id));
}

export default async function MonitorNotifications(): Promise<void> {
  console.log(
    `[DEBUG] MonitorNotifications running, LaunchType: ${environment.launchType}`,
  );

  const currentNotifications = getNotifications();
  const currentNotificationIds = new Set(
    currentNotifications.map((notification) => notification.id),
  );

  if (isFirstRun) {
    console.log("[INFO] First run, initializing notification IDs");
    lastNotificationIds = currentNotificationIds;
    isFirstRun = false;
    return;
  }

  const newNotifications = findNewNotifications(
    currentNotifications,
    lastNotificationIds,
  );

  if (newNotifications.length > 0) {
    console.log(`[INFO] Found ${newNotifications.length} new notification(s)`);
    for (const notification of newNotifications) {
      await handleNewNotification(notification);
    }
  } else {
    console.log("[DEBUG] No new notifications");
  }

  lastNotificationIds = currentNotificationIds;
}

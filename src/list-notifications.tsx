import {
  LaunchType,
  getPreferenceValues,
  launchCommand,
  showHUD,
} from "@raycast/api";
import {
  listNotifications,
  runNotifCommand,
  Preferences,
} from "./notif-client";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function shouldAutoOpenNotification(
  enabled: boolean,
  notifications: Array<{ isGroup: boolean }>,
): boolean {
  return enabled && notifications.length === 1 && !notifications[0].isGroup;
}

function shouldAlwaysOpenFirst(
  enabled: boolean,
  notifications: Array<{ isGroup: boolean }>,
): boolean {
  return (
    enabled &&
    notifications.length > 0 &&
    !notifications[notifications.length - 1].isGroup
  );
}

function getLatestNotification<T>(notifications: T[]): T {
  return notifications[notifications.length - 1];
}

export default async function ListNotificationsEntry(): Promise<void> {
  const { autoOpenSingleNotification, alwaysOpenFirstNotification } =
    getPreferenceValues<Preferences>();

  try {
    const notifications = listNotifications();

    if (notifications.length === 0) {
      await showHUD("📭 Notification Center is empty");
      return;
    }

    if (shouldAlwaysOpenFirst(alwaysOpenFirstNotification, notifications)) {
      const notification = getLatestNotification(notifications);
      runNotifCommand("click", notification.id);
      await showHUD(`✅ Opened latest notification #${notification.id}`);
      return;
    }

    if (shouldAutoOpenNotification(autoOpenSingleNotification, notifications)) {
      const notification = notifications[0];
      runNotifCommand("click", notification.id);
      await showHUD(`✅ Opened notification #${notification.id}`);
      return;
    }

    await launchCommand({
      name: "show-notifications",
      type: LaunchType.UserInitiated,
    });
  } catch (error: unknown) {
    const message = getErrorMessage(error);
    await showHUD(`❌ Failed to get notifications: ${message}`);
  }
}

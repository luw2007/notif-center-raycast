import {
  Action,
  ActionPanel,
  Color,
  Icon,
  List,
  showHUD,
  showToast,
  Toast,
  popToRoot,
} from "@raycast/api";
import { useCallback, useEffect, useState } from "react";
import {
  NotificationAction,
  NotificationItem,
  listNotifications,
  runNotifCommand,
} from "./notif-client";

const APP_ICON_MAP: Record<string, Icon> = {
  message: Icon.Message,
  mail: Icon.Envelope,
  calendar: Icon.Calendar,
  slack: Icon.SpeechBubble,
  trae: Icon.Code,
  code: Icon.Code,
  cursor: Icon.Code,
  wechat: Icon.TwoPeople,
  lark: Icon.Bird,
};

const DEFAULT_NOTIFICATION_ICON = Icon.Bell;

function getAppIcon(app: string): Icon {
  const lowerApp = app.toLowerCase();

  for (const [keyword, icon] of Object.entries(APP_ICON_MAP)) {
    if (lowerApp.includes(keyword)) {
      return icon;
    }
  }

  return DEFAULT_NOTIFICATION_ICON;
}

const ACTION_LABELS: Record<NotificationAction, string> = {
  click: "Open",
  dismiss: "Dismiss",
  expand: "Expand",
  collapse: "Collapse",
};

interface UseNotificationsResult {
  items: NotificationItem[];
  refresh: () => NotificationItem[];
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function useNotifications(): UseNotificationsResult {
  const [items, setItems] = useState<NotificationItem[]>([]);

  const refresh = useCallback((): NotificationItem[] => {
    try {
      const notifications = listNotifications();
      setItems(notifications);
      return notifications;
    } catch (error: unknown) {
      const message = getErrorMessage(error);
      showToast({
        style: Toast.Style.Failure,
        title: "Failed to refresh",
        message,
      });
      return [];
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { items, refresh };
}

async function handleNotificationAction(
  action: NotificationAction,
  notificationId: number,
  refresh: () => NotificationItem[],
): Promise<void> {
  try {
    runNotifCommand(action, notificationId);
    const updatedNotifications = refresh();

    if (updatedNotifications.length === 0) {
      await showHUD("📭 Notification Center is empty");
      await popToRoot();
      return;
    }

    const actionLabel = ACTION_LABELS[action];
    await showHUD(`✅ ${actionLabel} notification #${notificationId}`);
  } catch (error: unknown) {
    const message = getErrorMessage(error);
    const actionLabel = ACTION_LABELS[action].toLowerCase();
    await showToast({
      style: Toast.Style.Failure,
      title: `Failed to ${actionLabel}`,
      message,
    });
  }
}

export default function ShowNotifications() {
  const { items: notifications, refresh } = useNotifications();

  if (notifications.length === 0) {
    return <List isLoading />;
  }

  return (
    <List
      isLoading={false}
      searchBarPlaceholder="Filter notifications..."
      actions={
        <ActionPanel>
          <Action
            title="Refresh"
            icon={Icon.ArrowClockwise}
            shortcut={{ modifiers: ["cmd"], key: "r" }}
            onAction={refresh}
          />
        </ActionPanel>
      }
    >
      {notifications.map((notification) => {
        const displayTitle = notification.isGroup
          ? `▶ ${notification.app}`
          : notification.title || notification.app;

        return (
          <List.Item
            key={notification.id}
            icon={{
              source: getAppIcon(notification.app),
              tintColor: Color.Blue,
            }}
            title={displayTitle}
            subtitle={notification.body}
            accessories={[
              { tag: { value: notification.app, color: Color.Purple } },
              { text: `#${notification.id}` },
            ]}
            actions={
              <ActionPanel>
                <ActionPanel.Section title="Actions">
                  {!notification.isGroup && (
                    <Action
                      title="Click / Open"
                      icon={Icon.ArrowRight}
                      onAction={() =>
                        handleNotificationAction(
                          "click",
                          notification.id,
                          refresh,
                        )
                      }
                    />
                  )}
                  <Action
                    title="Dismiss"
                    icon={Icon.Trash}
                    style={Action.Style.Destructive}
                    shortcut={{ modifiers: ["cmd"], key: "d" }}
                    onAction={() =>
                      handleNotificationAction(
                        "dismiss",
                        notification.id,
                        refresh,
                      )
                    }
                  />
                  {notification.isGroup && (
                    <Action
                      title="Expand Group"
                      icon={Icon.ChevronDown}
                      shortcut={{ modifiers: ["cmd"], key: "e" }}
                      onAction={() =>
                        handleNotificationAction(
                          "expand",
                          notification.id,
                          refresh,
                        )
                      }
                    />
                  )}
                  {notification.isGroup && (
                    <Action
                      title="Collapse Group"
                      icon={Icon.ChevronUp}
                      shortcut={{ modifiers: ["cmd"], key: "l" }}
                      onAction={() =>
                        handleNotificationAction(
                          "collapse",
                          notification.id,
                          refresh,
                        )
                      }
                    />
                  )}
                </ActionPanel.Section>
                <ActionPanel.Section>
                  <Action
                    title="Refresh List"
                    icon={Icon.ArrowClockwise}
                    shortcut={{ modifiers: ["cmd"], key: "r" }}
                    onAction={refresh}
                  />
                  <Action.CopyToClipboard
                    title="Copy Notification Text"
                    content={notification.raw}
                    shortcut={{ modifiers: ["cmd"], key: "c" }}
                  />
                </ActionPanel.Section>
              </ActionPanel>
            }
          />
        );
      })}
    </List>
  );
}

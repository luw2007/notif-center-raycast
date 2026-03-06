import {
  Alert,
  confirmAlert,
  MenuBarExtra,
  getPreferenceValues,
  Icon,
  open,
  openCommandPreferences,
  showHUD,
} from "@raycast/api";
import { useLocalStorage, usePromise } from "@raycast/utils";
import { useEffect, useRef } from "react";
import {
  listNotifications,
  filterNotificationsByKeywords,
  NotificationItem,
  parseKeywords,
  Preferences,
  runNotifCommand,
} from "./notif-client";

const AUTO_CLICK_TIMEOUT_MS = 3000;
const MAX_ALERT_MESSAGE_LENGTH = 200;

const STORAGE_KEY_LAST_NOTIFICATION_IDS =
  "keyword-monitor:last-notification-ids";

async function clickNotification(notificationId: number): Promise<void> {
  try {
    console.log(`[DEBUG] Clicking notification #${notificationId}`);
    runNotifCommand("click", notificationId);
    await showHUD(`✅ 已打开通知 #${notificationId}`);
  } catch (error: unknown) {
    console.error(
      `[ERROR] Failed to click notification #${notificationId}:`,
      error,
    );
    await showHUD(`❌ 打开通知失败`);
  }
}

async function dismissNotification(notificationId: number): Promise<void> {
  try {
    console.log(`[DEBUG] Dismissing notification #${notificationId}`);
    runNotifCommand("dismiss", notificationId);
    await showHUD(`✅ 已关闭通知 #${notificationId}`);
  } catch (error: unknown) {
    console.error(
      `[ERROR] Failed to dismiss notification #${notificationId}:`,
      error,
    );
    await showHUD(`❌ 关闭通知失败`);
  }
}

function formatAlertMessage(notification: NotificationItem): string {
  const fullMessage = `${notification.title}\n${notification.body}`;
  return fullMessage.substring(0, MAX_ALERT_MESSAGE_LENGTH);
}

function findNewNotifications(
  current: NotificationItem[],
  previous: Set<number>,
): NotificationItem[] {
  return current.filter((notification) => !previous.has(notification.id));
}

async function handleNewNotificationAlert(
  notification: NotificationItem,
): Promise<void> {
  const alertTitle = `新通知：${notification.app}`;
  const alertMessage = formatAlertMessage(notification);

  let autoConfirmed = false;
  const autoClickTimer = setTimeout(async () => {
    autoConfirmed = true;
    await clickNotification(notification.id);
  }, AUTO_CLICK_TIMEOUT_MS);

  try {
    const userConfirmed = await confirmAlert({
      title: alertTitle,
      message: alertMessage,
      primaryAction: {
        title: "立即打开",
        style: Alert.ActionStyle.Default,
      },
      dismissAction: {
        title: "忽略",
        style: Alert.ActionStyle.Cancel,
      },
    });

    clearTimeout(autoClickTimer);

    if (!autoConfirmed && userConfirmed) {
      await clickNotification(notification.id);
    }
  } catch (error: unknown) {
    clearTimeout(autoClickTimer);
    console.error("[ERROR] Error showing alert:", error);
  }
}

export default function KeywordMonitor() {
  const {
    autoOpenSingleNotification,
    alwaysOpenFirstNotification,
    keywords: keywordsStr,
  } = getPreferenceValues<Preferences>();
  const keywords = parseKeywords(keywordsStr);

  const {
    value: lastNotificationIds = [],
    setValue: setLastNotificationIds,
    isLoading: isIdsLoading,
  } = useLocalStorage<number[]>(STORAGE_KEY_LAST_NOTIFICATION_IDS, []);
  const lastIdsRef = useRef<number[]>(lastNotificationIds);

  useEffect(() => {
    lastIdsRef.current = lastNotificationIds;
  }, [lastNotificationIds]);

  const {
    data: notifications = [],
    isLoading,
    error,
    revalidate,
  } = usePromise(
    async (
      rawKeywords: string,
      autoOpenSingle: boolean,
      alwaysOpenLatest: boolean,
    ): Promise<NotificationItem[]> => {
      const allNotifications = listNotifications();
      const parsedKeywords = parseKeywords(rawKeywords);

      const previousIds = new Set(lastIdsRef.current);
      const hasPreviousSnapshot = previousIds.size > 0;
      const currentIds = allNotifications.map(
        (notification) => notification.id,
      );

      if (hasPreviousSnapshot) {
        const newNotifications = findNewNotifications(
          allNotifications,
          previousIds,
        ).filter((notification) => !notification.isGroup);

        if (parsedKeywords.length === 0) {
          for (const notification of newNotifications) {
            await handleNewNotificationAlert(notification);
          }
        } else {
          const matchedNewNotifications = filterNotificationsByKeywords(
            newNotifications,
            parsedKeywords,
          );

          if (matchedNewNotifications.length > 0) {
            if (alwaysOpenLatest) {
              const notification =
                matchedNewNotifications[matchedNewNotifications.length - 1];
              await clickNotification(notification.id);
            } else if (autoOpenSingle && matchedNewNotifications.length === 1) {
              const notification = matchedNewNotifications[0];
              await clickNotification(notification.id);
            } else {
              await showHUD(
                `🔔 命中关键字：${matchedNewNotifications.length} 条`,
              );
            }
          }
        }
      }

      await setLastNotificationIds(currentIds);

      if (parsedKeywords.length === 0) {
        return [];
      }

      return filterNotificationsByKeywords(allNotifications, parsedKeywords);
    },
    [keywordsStr, autoOpenSingleNotification, alwaysOpenFirstNotification],
    { execute: !isIdsLoading },
  );

  useEffect(() => {
    if (isIdsLoading) return;
    const intervalId = setInterval(() => {
      if (!isLoading) {
        revalidate();
      }
    }, 5000);
    return () => clearInterval(intervalId);
  }, [isIdsLoading, isLoading, revalidate]);

  if (error) {
    console.error("[ERROR] Failed to get notifications:", error);
  }

  const hasKeywords = keywords.length > 0;
  const matchCount = notifications.length;

  let icon = Icon.MagnifyingGlass;
  let title = "";
  let tooltip = "关键字监听";

  if (isLoading) {
    icon = Icon.Clock;
    tooltip = "关键字监听加载中";
  } else if (!hasKeywords) {
    icon = Icon.Bell;
    tooltip = "全量新通知提醒已启用";
  } else if (matchCount > 0) {
    icon = Icon.Bell;
    title = `${matchCount}`;
    tooltip = `${matchCount} 条匹配通知`;
  } else {
    icon = Icon.MagnifyingGlass;
    tooltip = `监听中: ${keywords.join(", ")}`;
  }

  return (
    <MenuBarExtra icon={icon} title={title} tooltip={tooltip}>
      <MenuBarExtra.Section title="关键字监听">
        {!hasKeywords ? (
          <MenuBarExtra.Item title="已启用全量新通知提醒" icon={Icon.Bell} />
        ) : matchCount === 0 ? (
          <MenuBarExtra.Item
            title={`监听中: ${keywords.join(", ")}`}
            icon={Icon.Eye}
          />
        ) : (
          <>
            <MenuBarExtra.Item
              title={`找到 ${matchCount} 条匹配通知`}
              icon={Icon.CheckCircle}
            />
          </>
        )}
      </MenuBarExtra.Section>

      {hasKeywords && matchCount > 0 && (
        <MenuBarExtra.Section title="匹配的通知">
          {notifications.map((notification) => (
            <MenuBarExtra.Item
              key={notification.id}
              title={notification.title || notification.app}
              subtitle={notification.app}
              icon={Icon.Message}
              onAction={async () => {
                await clickNotification(notification.id);
              }}
              alternate={
                <MenuBarExtra.Item
                  title={notification.title || notification.app}
                  subtitle="按住 ⌥ 关闭通知"
                  icon={Icon.Trash}
                  onAction={async () => {
                    await dismissNotification(notification.id);
                  }}
                />
              }
            />
          ))}
        </MenuBarExtra.Section>
      )}

      <MenuBarExtra.Section>
        <MenuBarExtra.Item
          title="配置关键字..."
          icon={Icon.Gear}
          onAction={openCommandPreferences}
          shortcut={{ modifiers: ["cmd"], key: "," }}
        />
        <MenuBarExtra.Item
          title="打开通知中心"
          icon={Icon.List}
          onAction={async () => {
            await open(
              "x-apple.systempreferences:com.apple.preference.notifications",
            );
          }}
          shortcut={{ modifiers: ["cmd"], key: "o" }}
        />
      </MenuBarExtra.Section>
    </MenuBarExtra>
  );
}

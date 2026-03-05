import {
  MenuBarExtra,
  open,
  getPreferenceValues,
  openCommandPreferences,
  Icon,
  showHUD,
} from "@raycast/api";
import { usePromise } from "@raycast/utils";
import {
  NotificationItem,
  listNotifications,
  runNotifCommand,
  parseKeywords,
  filterNotificationsByKeywords,
  Preferences,
} from "./notif-client";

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

export default function KeywordMonitor() {
  const {
    autoOpenKeywordMatch,
    keywords: keywordsStr,
  } = getPreferenceValues<Preferences>();
  const keywords = parseKeywords(keywordsStr);

  const {
    data: notifications = [],
    isLoading,
    error,
  } = usePromise(
    async (rawKeywords: string): Promise<NotificationItem[]> => {
      const parsedKeywords = parseKeywords(rawKeywords);
      if (parsedKeywords.length === 0) {
        return [];
      }

      const allNotifications = listNotifications();
      return filterNotificationsByKeywords(allNotifications, parsedKeywords);
    },
    [keywordsStr],
  );

  if (error) {
    console.error("[ERROR] Failed to get notifications:", error);
  }

  const hasKeywords = keywords.length > 0;
  const matchCount = notifications.length;

  let icon = Icon.MagnifyingGlass;
  let title = "";
  let tooltip = "关键字监听";

  if (!hasKeywords) {
    icon = Icon.ExclamationMark;
    title = "";
    tooltip = "未配置关键字";
  } else if (isLoading) {
    icon = Icon.Clock;
    title = "";
    tooltip = "关键字监听加载中";
  } else if (hasKeywords) {
    if (matchCount > 0) {
      icon = Icon.Bell;
      title = `${matchCount}`;
      tooltip = `${matchCount} 条匹配通知`;
    } else {
      icon = Icon.MagnifyingGlass;
      title = "";
      tooltip = `监听中: ${keywords.join(", ")}`;
    }
  }

  return (
    <MenuBarExtra icon={icon} title={title} tooltip={tooltip}>
      <MenuBarExtra.Section title="关键字监听">
        {!hasKeywords ? (
          <MenuBarExtra.Item
            title="请先配置关键字"
            icon={Icon.ExclamationMark}
            onAction={openCommandPreferences}
          />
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
            {autoOpenKeywordMatch && (
              <MenuBarExtra.Item title="(自动打开已启用)" icon={Icon.Check} />
            )}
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

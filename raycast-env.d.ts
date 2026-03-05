/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** notif Binary Path - Absolute path to the notif binary */
  "notifPath": string,
  /** Auto Open Single Notification - Automatically open the notification when only one exists in Notification Center */
  "autoOpenSingleNotification": boolean,
  /** Always Open Latest Notification - Always open the latest (most recent) notification automatically, regardless of how many notifications exist. Note: Notifications are displayed in FIFO order, with the newest at the bottom. */
  "alwaysOpenFirstNotification": boolean,
  /** Keywords for Monitoring - Comma-separated keywords to filter notifications (case-insensitive) */
  "keywords": string,
  /** Auto Open Keyword Matched Notification - Automatically open notification when keyword is matched */
  "autoOpenKeywordMatch": boolean
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `list-notifications` command */
  export type ListNotifications = ExtensionPreferences & {}
  /** Preferences accessible in the `show-notifications` command */
  export type ShowNotifications = ExtensionPreferences & {}
  /** Preferences accessible in the `monitor-notifications` command */
  export type MonitorNotifications = ExtensionPreferences & {}
  /** Preferences accessible in the `keyword-monitor` command */
  export type KeywordMonitor = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `list-notifications` command */
  export type ListNotifications = {}
  /** Arguments passed to the `show-notifications` command */
  export type ShowNotifications = {}
  /** Arguments passed to the `monitor-notifications` command */
  export type MonitorNotifications = {}
  /** Arguments passed to the `keyword-monitor` command */
  export type KeywordMonitor = {}
}


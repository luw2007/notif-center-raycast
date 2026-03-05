#!/bin/bash

echo "📨 发送测试通知..."

# 发送包含 "urgent" 关键字的通知
osascript -e 'display notification "This is an urgent message that needs attention" with title "Urgent Alert"'
sleep 1

# 发送包含 "error" 关键字的通知
osascript -e 'display notification "An error occurred in the system" with title "Error Report"'
sleep 1

# 发送包含 "important" 关键字的通知
osascript -e 'display notification "Important meeting reminder" with title "Calendar"'
sleep 1

# 发送不包含关键字的通知
osascript -e 'display notification "Just a regular notification" with title "Info"'

echo "✅ 测试通知发送完成!"
echo "👉 现在点击菜单栏的 🔍 图标查看匹配结果"
echo "💡 预期应该匹配到 3 条通知(包含 urgent, error, important)"

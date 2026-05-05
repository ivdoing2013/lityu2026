#!/usr/bin/env python3
import os

html_file = "/Users/simon/Desktop/yuji-suce-app/public/index.html"

with open(html_file, 'r', encoding='utf-8') as f:
    html_content = f.read()

# 重新排列页面结构
# 找到各个部分的开始位置
auth_card_start = html_content.find('<section class="card" id="auth-card">')
auth_card_end = html_content.find('</section>', html_content.find('<section class="card" id="auth-card">')) + len('</section>')
auth_card = html_content[auth_card_start:auth_card_end]

emergency_card_start = html_content.find('<section class="card" id="emergency-card">')
emergency_card_end = html_content.find('</section>', emergency_card_start) + len('</section>')
emergency_card = html_content[emergency_card_start:emergency_card_end]

# 移除原来的登录卡片和紧急测试卡片
html_content = html_content[:auth_card_start] + html_content[auth_card_end:]
emergency_pos = html_content.find('<section class="card" id="emergency-card">')
html_content = html_content[:emergency_pos] + html_content[emergency_card_end:]

# 在header之后插入登录卡片和紧急测试卡片
header_end = html_content.find('</header>')
insert_pos = header_end + len('</header>')

new_layout = '\n      ' + auth_card + '\n\n      ' + emergency_card + '\n\n      '

html_content = html_content[:insert_pos] + new_layout + html_content[insert_pos:]

with open(html_file, 'w', encoding='utf-8') as f:
    f.write(html_content)

print("Successfully rearranged layout - login/register on top")

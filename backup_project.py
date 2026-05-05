#!/usr/bin/env python3
import os
import shutil
from datetime import datetime

# 定义路径
source_dir = "/Users/simon/Desktop/yuji-suce-app"
backup_dir = "/Users/simon/Desktop/myob/ivdata"
backup_name = f"yuji-suce-app-backup-{datetime.now().strftime('%Y-%m-%d')}-v1.0"
backup_path = os.path.join(backup_dir, backup_name)

try:
    # 检查源目录
    if not os.path.exists(source_dir):
        print(f"错误：源目录 {source_dir} 不存在")
        exit(1)

    # 创建备份目录
    os.makedirs(backup_path, exist_ok=True)
    print(f"创建备份目录：{backup_path}")

    # 复制所有文件和目录
    items = os.listdir(source_dir)
    for item in items:
        src_path = os.path.join(source_dir, item)
        dst_path = os.path.join(backup_path, item)
        
        if os.path.isdir(src_path):
            shutil.copytree(src_path, dst_path)
            print(f"  ✓ 复制目录: {item}")
        else:
            shutil.copy2(src_path, dst_path)
            print(f"  ✓ 复制文件: {item}")

    # 验证备份
    backup_items = os.listdir(backup_path)
    print(f"\n备份完成！")
    print(f"备份路径：{backup_path}")
    print(f"备份内容：{len(backup_items)} 个项目")
    print(f"\n备份的文件和目录：")
    for item in sorted(backup_items):
        item_path = os.path.join(backup_path, item)
        if os.path.isdir(item_path):
            count = len(os.listdir(item_path))
            print(f"  📁 {item}/ ({count} 个项目)")
        else:
            size = os.path.getsize(item_path)
            print(f"  📄 {item} ({size} bytes)")

except Exception as e:
    print(f"备份失败：{e}")
    import traceback
    traceback.print_exc()
    exit(1)

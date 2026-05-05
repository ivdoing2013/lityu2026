#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Process existing Excel file in opct directory
"""

import os
import shutil
import time
import datetime
from pathlib import Path

# Config
OBSIDIAN_FOLDER = "/Users/simon/Desktop/myob/ivdata/opcc"
INPUT_DIR = Path(os.path.expanduser("~/Desktop")) / "opct"
ARCHIVE_ROOT = INPUT_DIR / "ckok"

# File type mapping
EXT_MAP = {
    ".pdf": "pdf",
    ".docx": "docx",
    ".doc": "docx",
    ".xlsx": "xlsx",
    ".xls": "xlsx",
    ".jpg": "pic",
    ".jpeg": "pic",
    ".png": "pic",
    ".gif": "pic",
    ".bmp": "pic",
    ".mp4": "pic",
    ".mov": "pic",
    ".avi": "pic",
}

# OPC keywords
OPC_KEYWORDS = {
    "OPC-UA": "#OPC-UA",
    "OPC UA": "#OPC-UA",
    "PLC": "#PLC",
    "Kepware": "#Kepware",
    "SCADA": "#SCADA",
    "HMI": "#HMI",
    "Modbus": "#Modbus",
    "DCS": "#DCS",
    "组态": "#组态",
    "监控": "#监控",
    "自动化": "#自动化",
    "工控": "#工控",
    "传感器": "#传感器",
    "变频器": "#变频器",
    "西门子": "#西门子",
    "Siemens": "#西门子",
    "Rockwell": "#Rockwell",
    "ABB": "#ABB",
}

# Log function
def log(msg):
    ts = datetime.datetime.now().strftime("%H:%M:%S")
    print(f"[{ts}] {msg}")

# Initialize directories
def init_dirs():
    for d in ["pdf", "docx", "xlsx", "pic", "others"]:
        (ARCHIVE_ROOT / d).mkdir(parents=True, exist_ok=True)
    Path(OBSIDIAN_FOLDER).mkdir(parents=True, exist_ok=True)
    log("✅ 目录初始化完成")

# Extract Excel content
def extract_excel(path):
    try:
        import pandas as pd
        df = pd.read_excel(str(path), sheet_name=None)
        text = ""
        for sheet_name, sheet_data in df.items():
            text += f"### 工作表：{sheet_name}\n\n"
            cols = list(sheet_data.columns)
            text += "| " + " | ".join(str(c) for c in cols) + " |\n"
            text += "| " + " | ".join("---" for _ in cols) + " |\n"
            for _, row in sheet_data.head(20).iterrows():
                vals = [str(v).replace("\n", " ").replace("|", "｜") if str(v) != "nan" else "" for v in row]
                text += "| " + " | ".join(vals) + " |\n"
            text += "\n"
        return text[:15000]
    except ImportError:
        return "⚠️ 缺少依赖：请运行 `pip3 install pandas openpyxl`"
    except Exception as e:
        return f"Excel 解析失败：{e}"

# Detect OPC keywords
def detect_opc_keywords(content):
    tags = []
    for kw, tag in OPC_KEYWORDS.items():
        if kw.lower() in content.lower():
            if tag not in tags:
                tags.append(tag)
    return tags

# Process file
def process_file(f):
    log(f"开始处理：{f.name}")
    time.sleep(2.7)
    
    if not f.exists():
        log(f"❌ 文件不存在：{f.name}")
        return
    
    name = f.stem
    ext = f.suffix.lower()
    sub = EXT_MAP.get(ext, "others")
    target = ARCHIVE_ROOT / sub / f.name
    
    if target.exists():
        ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        target = ARCHIVE_ROOT / sub / f"{name}_{ts}{ext}"
    
    try:
        shutil.move(str(f), str(target))
        log(f"📁 归档：{f.name}  →  {sub}/")
    except Exception as e:
        log(f"❌ 归档失败：{f.name} ({e})")
        return
    
    content = ""
    parse_note = ""
    if ext in [".xlsx", ".xls"]:
        content = extract_excel(target)
        parse_note = "Excel 表格"
    elif ext in [".docx", ".doc"]:
        parse_note = "Word 文档"
    elif ext == ".pdf":
        parse_note = "PDF 文档"
    else:
        parse_note = f"其他格式文件（{ext}）"
    
    extra_tags = detect_opc_keywords(content)
    tags_str = "#OPC #自动归档"
    if extra_tags:
        tags_str += " " + " ".join(extra_tags)
    
    now = datetime.datetime.now()
    date_str = now.strftime("%Y-%m-%d")
    time_str = now.strftime("%H:%M:%S")
    
    md_file = Path(OBSIDIAN_FOLDER) / f"【文档】{name}.md"
    
    md_content = f"""---
title: "{name}"
date: {date_str}
tags: [OPC, 自动归档, {sub}]
type: {sub}
source: {f.name}
---

# 【文档】{name}

| 属性 | 值 |
|------|-----|
| 原始文件 | `{f.name}` |
| 类型 | {parse_note} |
| 分类 | #{sub} |
| 归档路径 | `{target}` |
| 处理时间 | {date_str} {time_str} |
| 标签 | {tags_str} |

---

## 📄 内容预览

{content if content else f"（{parse_note}，无可提取的文字内容）"}

---

## 🔗 打开原文件

[点击打开：{f.name}](file://{target})

---
*本文件由 OPC 本地知识库自动化工具自动生成 · {date_str}*
"""
    
    try:
        with open(md_file, "w", encoding="utf-8") as mf:
            mf.write(md_content)
        log(f"📝 生成 MD：【文档】{name}.md")
        if extra_tags:
            log(f"🏷️  检测到 OPC 关键词标签：{' '.join(extra_tags)}")
    except Exception as e:
        log(f"❌ 生成 MD 失败：{name}.md ({e})")

# Main
def main():
    print("=" * 55)
    print("  处理 opct 目录中的现有文件")
    print("=" * 55)
    
    init_dirs()
    
    if INPUT_DIR.exists():
        for f in INPUT_DIR.iterdir():
            if f.is_file() and not f.name.startswith(".") and f.name != "opc_tool.log":
                process_file(f)
    else:
        log("❌ 监控文件夹不存在")
    
    print("=" * 55)
    print("  处理完成")
    print("=" * 55)

if __name__ == "__main__":
    main()
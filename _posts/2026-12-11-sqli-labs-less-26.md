---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-26"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-26"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-26

## 实验模块

模块：SQL注入

场景：多重字符过滤与规范化顺序

## 漏洞场景

题目名称：Less-26；平台：SQLi-Labs；方向：Web。

Less-26 在逻辑词限制之外加入空白、注释相关字符和斜线等处理。规则越多，越需要记录顺序与数据表示，但规则数量本身并不等于安全强度。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | GET 参数 id |
| 查询上下文 | 经过多条替换规则后进入单引号字符串 |
| 页面反馈 | 显示查询字段或数据库错误，并展示过滤后的提示信息。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成你的本地靶场地址。用已知存在的测试编号替换 `1`，用已知未占用的编号替换 `999999`。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-26/?id=1"
curl.exe -i "$labBase/Less-26/?id=999999"
```

2. **服务器返回**

正常数字不会被多条替换规则改写。存在记录时显示账号字段，页面同时可见过滤提示。

用未占用的数字对照，仍会有过滤提示，但不会显示匹配记录字段。

3. **修复复核**

在修复版本中，把编号验证为整数，再绑定到 `:id`。

```sql
SELECT username FROM users WHERE id = :id LIMIT 1;
```

在修复版分别提交 `1`、空值和 `abc`，确认只有符合范围的整数会交给数据库。

## 分析与解答

### 1. 过滤空白就能限制 SQL 的全部结构吗？

不能据此作保证。安全设计不应依赖穷举语言的所有文本表示。

### 2. 为什么强调处理顺序？

编码、解码与替换可能作用于不同形式的值。只有记录完整顺序，才能知道业务层最终使用了什么。

## 漏洞原理与修复思路

按统一规范处理输入一次，验证编号格式和范围，然后绑定参数；在服务端日志中记录必要诊断信息，不直接回显内部处理结果。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-26 要学会画清输入处理链。复杂过滤不会自动解决最后一步的 SQL 拼接。

## 参考源码

[Less-26/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-26/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-26)

---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-31"
date: 2026-12-13
completed: true
module: "SQL注入"
sqli_lab: "less-31"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-31

## 实验模块

模块：SQL注入

场景：参数解析与双引号括号

## 漏洞场景

比较 index.php 与 login.php 的正常响应。后者还执行自定义参数校验，校验与最终使用的值需要一致。

| 观察项 | 本关行为 |
| --- | --- |
| 输入位置与上下文 | GET id，经双引号包裹后放入括号 |
| 环境 | 本地 SQLi-Labs；数据库需完成初始化 |

## 测试过程

1. **发送的请求**

在 PowerShell 中运行以下命令。把 `$labBase` 改成本地靶场地址，`1` 换成已知存在的测试编号，`999999` 换成已知未占用的编号。命令里的 `-i` 会显示响应头和正文。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-31/?id=1"
curl.exe -i "$labBase/Less-31/?id=999999"
curl.exe -i "$labBase/Less-31/login.php?id=1"
```

2. **服务器返回**

匹配记录时正文出现 `Your Login name:` 和 `Your Password:`，字段值取决于测试数据库。没有匹配行时，这两项不出现。 发生数据库执行异常时，错误分支可输出详细信息；正常查询没有匹配行时，不保证出现数据库错误。

3. **修复复核**

在修复版本中先将编号校验为业务范围内的整数，再绑定 `:id`。用已存在编号和未占用编号核对命中与未命中。空值、数组和普通文本 `abc` 应在查询前被拒绝。

```sql
SELECT username FROM users WHERE id = :id LIMIT 1;
```

## 分析与解答

### 为什么要分开看两个入口？

它们的正常查询接近，但 login.php 另有校验流程。只检查首页会漏掉这条数据流。

### 如何判断这次复核是否有效？

同时核对请求参数、响应分支和修复版本的数据库调用。正常请求得到结果只能证明该业务路径可用，确认参数绑定还需要检查实际执行的固定模板及参数传递。

## 漏洞原理与修复思路

用同一个解析后的整数做校验和绑定，重复参数直接拒绝。

## 学习总结

本关重点是参数解析与双引号括号。它们的正常查询接近，但 login.php 另有校验流程。只检查首页会漏掉这条数据流。

## 参考源码

[Less-31/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-31/index.php) · [Less-31/login.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-31/login.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-31)

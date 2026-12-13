---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-41"
date: 2026-12-13
completed: true
module: "SQL注入"
sqli_lab: "less-41"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-41

## 实验模块

模块：SQL注入

场景：数值条件与关闭查询错误

## 漏洞场景

与 Less-39 的正常回显相近，详细查询异常输出被关闭。

| 观察项 | 本关行为 |
| --- | --- |
| 输入位置与上下文 | GET id，数值条件 |
| 环境 | 本地 SQLi-Labs；数据库需完成初始化 |

## 测试过程

1. **发送的请求**

在 PowerShell 中运行以下命令。把 `$labBase` 改成本地靶场地址，`1` 换成已知存在的测试编号，`999999` 换成已知未占用的编号。命令里的 `-i` 会显示响应头和正文。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-41/?id=1"
curl.exe -i "$labBase/Less-41/?id=999999"
```

2. **服务器返回**

匹配记录时正文出现 `Your Username is :` 和 `Your Password is :`。没有匹配行时，这两项账号输出不出现。 本关关闭了详细查询错误输出，连接失败另有提示。

3. **修复复核**

在修复版本中先将编号校验为业务范围内的整数，再绑定 `:id`。用已存在编号和未占用编号核对命中与未命中。空值、数组和普通文本 `abc` 应在查询前被拒绝。

```sql
SELECT username FROM users WHERE id = :id LIMIT 1;
```

## 分析与解答

### 页面空白代表什么？

可能是没有结果，也可能是查询执行失败，需要服务端日志区分。

### 如何判断这次复核是否有效？

同时核对请求参数、响应分支和修复版本的数据库调用。正常请求得到结果只能证明该业务路径可用，确认参数绑定还需要检查实际执行的固定模板及参数传递。

## 漏洞原理与修复思路

用参数绑定替换数值文本拼接，错误只进入服务端日志。

## 学习总结

本关重点是数值条件与关闭查询错误。可能是没有结果，也可能是查询执行失败，需要服务端日志区分。

## 参考源码

[Less-41/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-41/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-41)

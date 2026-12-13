---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-35"
date: 2026-12-13
completed: true
module: "SQL注入"
sqli_lab: "less-35"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-35

## 实验模块

模块：SQL注入

场景：数值条件与类型校验

## 漏洞场景

编号进入数值条件，通用字符串转义不会替代数字类型校验。

| 观察项 | 本关行为 |
| --- | --- |
| 输入位置与上下文 | GET id，转义后用于未加引号的条件 |
| 环境 | 本地 SQLi-Labs；数据库需完成初始化 |

## 测试过程

1. **发送的请求**

在 PowerShell 中运行以下命令。把 `$labBase` 改成本地靶场地址，`1` 换成已知存在的测试编号，`999999` 换成已知未占用的编号。命令里的 `-i` 会显示响应头和正文。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-35/?id=1"
curl.exe -i "$labBase/Less-35/?id=999999"
```

2. **服务器返回**

匹配记录时正文出现 `Your Login name:` 和 `Your Password:`，字段值取决于测试数据库。没有匹配行时，这两项不出现。 发生数据库执行异常时，错误分支可输出详细信息；正常查询没有匹配行时，不保证出现数据库错误。

3. **修复复核**

在修复版本中先将编号校验为业务范围内的整数，再绑定 `:id`。用已存在编号和未占用编号核对命中与未命中。空值、数组和普通文本 `abc` 应在查询前被拒绝。

```sql
SELECT username FROM users WHERE id = :id LIMIT 1;
```

## 分析与解答

### 数字型输入如何检查？

以业务允许的整数范围为准。外观像数字和已完成类型校验是两件不同的事。

### 如何判断这次复核是否有效？

同时核对请求参数、响应分支和修复版本的数据库调用。正常请求得到结果只能证明该业务路径可用，确认参数绑定还需要检查实际执行的固定模板及参数传递。

## 漏洞原理与修复思路

拒绝数组、空值和超范围编号，然后按整数绑定。

## 学习总结

本关重点是数值条件与类型校验。以业务允许的整数范围为准。外观像数字和已完成类型校验是两件不同的事。

## 参考源码

[Less-35/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-35/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-35)

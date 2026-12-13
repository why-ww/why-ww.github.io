---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-33"
date: 2026-12-13
completed: true
module: "SQL注入"
sqli_lab: "less-33"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-33

## 实验模块

模块：SQL注入

场景：addslashes 与字符集

## 漏洞场景

与 Less-32 比较，转义改由 addslashes 完成，查询前仍设置 gbk。函数替换没有改变字符串拼接的数据流。

| 观察项 | 本关行为 |
| --- | --- |
| 输入位置与上下文 | GET id，经过 addslashes 后进入单引号字符串 |
| 环境 | 本地 SQLi-Labs；数据库需完成初始化 |

## 测试过程

1. **发送的请求**

在 PowerShell 中运行以下命令。把 `$labBase` 改成本地靶场地址，`1` 换成已知存在的测试编号，`999999` 换成已知未占用的编号。命令里的 `-i` 会显示响应头和正文。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-33/?id=1"
curl.exe -i "$labBase/Less-33/?id=999999"
```

2. **服务器返回**

匹配记录时正文出现 `Your Login name:` 和 `Your Password:`，字段值取决于测试数据库。没有匹配行时，这两项不出现。 发生数据库执行异常时，错误分支可输出详细信息；正常查询没有匹配行时，不保证出现数据库错误。

3. **修复复核**

在修复版本中先将编号校验为业务范围内的整数，再绑定 `:id`。用已存在编号和未占用编号核对命中与未命中。空值、数组和普通文本 `abc` 应在查询前被拒绝。

```sql
SELECT username FROM users WHERE id = :id LIMIT 1;
```

## 分析与解答

### 与上一关有什么不同？

上一关自己替换字符，本关调用 addslashes。两者都要放到最终数据库连接的编码环境中检查。

### 如何判断这次复核是否有效？

同时核对请求参数、响应分支和修复版本的数据库调用。正常请求得到结果只能证明该业务路径可用，确认参数绑定还需要检查实际执行的固定模板及参数传递。

## 漏洞原理与修复思路

使用驱动的字符集设置接口和预处理语句，删除依赖通用字符串转义的查询构造。

## 学习总结

本关重点是addslashes 与字符集。上一关自己替换字符，本关调用 addslashes。两者都要放到最终数据库连接的编码环境中检查。

## 参考源码

[Less-33/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-33/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-33)

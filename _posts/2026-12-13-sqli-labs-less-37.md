---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-37"
date: 2026-12-13
completed: true
module: "SQL注入"
sqli_lab: "less-37"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-37

## 实验模块

模块：SQL注入

场景：POST 驱动转义与编码

## 漏洞场景

两个表单字段先处理，再执行 SET NAMES gbk。与 Less-36 相比，入口变成登录请求体。

| 观察项 | 本关行为 |
| --- | --- |
| 输入位置与上下文 | POST uname、passwd，分别经数据库转义 |
| 环境 | 本地 SQLi-Labs；数据库需完成初始化 |

## 测试过程

1. **发送的请求**

在 PowerShell 中运行以下命令。修改本地靶场地址，输入已有的临时测试账号。第二次提交的错误密码要与正确密码不同。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "临时测试用户名"
$labPass = Read-Host "临时测试密码"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labPass" "$labBase/Less-37/index.php"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=lab-wrong-password" "$labBase/Less-37/index.php"
```

2. **服务器返回**

正确密码进入成功图片分支，并显示匹配记录的账号字段。错误密码进入失败图片分支。实际发生数据库异常时，失败路径还可能显示详细错误。

3. **修复复核**

下面的 SQL 适用于已经迁移密码哈希的修复版本。绑定用户名取得哈希，再在应用中调用 `password_verify()`。复核正确密码、错误密码和缺少字段三种情况，只有正确认证才建立有效会话。

```sql
SELECT id, password_hash FROM users WHERE username = :username LIMIT 1;
```

## 分析与解答

### GET 与 POST 会改变根因吗？

传输位置发生变化，数据进入查询的构造方式仍需逐项审查。

### 如何判断这次复核是否有效？

同时核对请求参数、响应分支和修复版本的数据库调用。正常请求得到结果只能证明该业务路径可用，确认参数绑定还需要检查实际执行的固定模板及参数传递。

## 漏洞原理与修复思路

统一连接编码，按用户名绑定查询，在应用层验证密码哈希。

## 学习总结

本关重点是POST 驱动转义与编码。传输位置发生变化，数据进入查询的构造方式仍需逐项审查。

## 参考源码

[Less-37/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-37/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-37)

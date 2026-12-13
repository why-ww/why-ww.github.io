---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-43"
date: 2026-12-13
completed: true
module: "SQL注入"
sqli_lab: "less-43"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-43

## 实验模块

模块：SQL注入

场景：带括号的登录条件

## 漏洞场景

与 Less-42 的区别是条件外增加括号，登录流程和多语句接口保持相近。

| 观察项 | 本关行为 |
| --- | --- |
| 输入位置与上下文 | POST login_user、login_password，各自有引号和括号 |
| 环境 | 本地 SQLi-Labs；数据库需完成初始化 |

## 测试过程

1. **发送的请求**

在 PowerShell 中运行以下命令。修改本地靶场地址，输入已有的临时测试账号。第二次提交的错误密码要与正确密码不同。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "临时测试用户名"
$labPass = Read-Host "临时测试密码"
curl.exe -i --data-urlencode "login_user=$labUser" --data-urlencode "login_password=$labPass" "$labBase/Less-43/login.php"
curl.exe -i --data-urlencode "login_user=$labUser" --data-urlencode "login_password=lab-wrong-password" "$labBase/Less-43/login.php"
```

2. **服务器返回**

正确密码匹配记录后，程序设置会话和 Auth Cookie，并发送指向 `logged-in.php` 的 Location 响应头。错误密码进入 `slap1.jpg` 图片分支。curl 默认停在这一条响应，因此可以直接检查响应头。 本关保留查询错误详情输出。

3. **修复复核**

下面的 SQL 适用于已经迁移密码哈希的修复版本。绑定用户名取得哈希，再在应用中调用 `password_verify()`。复核正确密码、错误密码和缺少字段三种情况，只有正确认证才建立有效会话。

```sql
SELECT id, password_hash FROM users WHERE username = :username LIMIT 1;
```

## 分析与解答

### 括号会带来保护吗？

括号表达查询结构，安全性依赖输入传递方式和身份校验。

### 如何判断这次复核是否有效？

同时核对请求参数、响应分支和修复版本的数据库调用。正常请求得到结果只能证明该业务路径可用，确认参数绑定还需要检查实际执行的固定模板及参数传递。

## 漏洞原理与修复思路

固定用户名查询模板，应用层验证密码哈希，成功后更新会话标识。

## 学习总结

本关重点是带括号的登录条件。括号表达查询结构，安全性依赖输入传递方式和身份校验。

## 参考源码

[Less-43/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-43/index.php) · [Less-43/login.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-43/login.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-43)

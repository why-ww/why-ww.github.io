---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-24"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-24"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-24

## 实验模块

模块：SQL注入

场景：二次使用数据库内容的信任边界

## 漏洞场景

题目名称：Less-24；平台：SQLi-Labs；方向：Web。

Less-24 的输入不是在第一次提交时立即体现风险。用户名先被保存，登录后又进入会话，最后在改密操作中被重新拼成 SQL。这就是二次注入讨论的核心：存储过的数据不自动变成可信代码。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | 注册用户名，经数据库保存和登录会话后进入改密流程 |
| 查询上下文 | 改密时从会话取出的用户名再次拼入 UPDATE 条件 |
| 页面反馈 | 注册、登录与改密分别处理结果；改密根据受影响行数显示成功或失败。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成你的本地靶场地址。三条请求依次注册、登录和改密。只使用可重置的临时账号，登录后把服务器设置的 Cookie 带到改密请求中。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "未注册的临时用户名"
$labPass = Read-Host "临时账号的密码"
$labNewPass = Read-Host "与旧密码不同的新密码"
$labCookieJar = [IO.Path]::GetTempFileName()
curl.exe -i --data-urlencode "username=$labUser" --data-urlencode "password=$labPass" --data-urlencode "re_password=$labPass" --data "submit=Register" "$labBase/Less-24/login_create.php"
curl.exe -i -c "$labCookieJar" --data-urlencode "login_user=$labUser" --data-urlencode "login_password=$labPass" --data "mysubmit=Login" "$labBase/Less-24/login.php"
curl.exe -i -b "$labCookieJar" --data-urlencode "current_password=$labPass" --data-urlencode "password=$labNewPass" --data-urlencode "re_password=$labNewPass" --data "submit=Reset" "$labBase/Less-24/pass_change.php"
Remove-Item -LiteralPath $labCookieJar
```

2. **服务器返回**

注册成功后页面提示返回登录页。登录成功后跳转到 `logged-in.php`。改密更新一条记录时显示 `Password successfully updated`；两次输入的新密码不一致时，页面会提示检查这两个字段。

3. **修复复核**

注册和登录分别绑定参数，改密阶段从服务端会话取得用户 ID。

```sql
UPDATE users SET password_hash = :new_hash WHERE id = :session_user_id;
```

用临时账号检查新密码可用、旧密码失效。再用错误旧密码提交一次，确认密码未改变。

## 分析与解答

### 1. 为什么从数据库读出来的数据也可能有风险？

数据库保存的是业务值。这个值最初可以来自用户，取出后再拼进 SQL，就进入了一个新的解释环境。

### 2. 注册时处理过一次，为什么还不够？

处理只对具体使用位置负责，不会给数据永久附加“安全”属性。每次进入数据库调用都应绑定参数。

## 漏洞原理与修复思路

所有 SQL 调用分别参数化；会话保存稳定的用户标识；改密重新检查身份、旧密码和 CSRF，使用密码哈希，并确保只更新授权账号。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-24 要沿注册、存储、登录和改密追踪数据生命周期。安全边界不会因为经过数据库或会话而消失。

## 参考源码

[Less-24/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-24/index.php) · [Less-24/login_create.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-24/login_create.php) · [Less-24/login.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-24/login.php) · [Less-24/pass_change.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-24/pass_change.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-24)

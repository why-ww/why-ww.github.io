---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-17"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-17"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-17

## 实验模块

模块：SQL注入

场景：密码更新中的 UPDATE 数据流

## 漏洞场景

题目名称：Less-17；平台：SQLi-Labs；方向：Web。

Less-17 不只是登录查询。程序先找出用户，再用提交的密码执行更新。它说明 SQL 注入也可能出现在写入操作中，而且同一请求里的两个字段不一定采用相同的处理方式。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | POST 字段 uname、passwd |
| 查询上下文 | 用户名经过 check_input；密码直接进入 UPDATE 的单引号值位置 |
| 页面反馈 | 先查询用户名，匹配后执行更新；更新错误可能直接显示。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址。只用可重置的临时账号，因为这次正常请求会更新该账号的密码。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "临时测试用户名"
$labNewPass = Read-Host "本次测试的新密码"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labNewPass" "$labBase/Less-17/"
```

2. **服务器返回**

用户名匹配时进入更新分支，页面显示该分支的图片。数据库更新出错时，该分支还能显示内部错误。要确认密码是否真正改变，再用临时账号验证新密码有效。

3. **修复复核**

在修复版本中，先确认会话身份并校验旧密码，再绑定新密码哈希和会话里的用户 ID。

```sql
UPDATE users SET password_hash = :new_hash WHERE id = :session_user_id;
```

核对成功请求只改变该测试账号。旧密码错误时不执行更新。

## 分析与解答

### 1. 过滤用户名为什么不够？

密码字段走了另一条处理路径，仍被拼进更新语句。安全性不能从一个字段推广到所有字段。

### 2. UPDATE 与 SELECT 的区别在哪里？

SELECT 主要读取记录，UPDATE 会改变已有记录，因此修复验证还必须检查授权范围和数据是否被意外修改。

## 漏洞原理与修复思路

更新语句中的值全部参数化；以服务端认证后的用户标识限定记录；执行旧密码验证与必要的 CSRF 防护；存储密码哈希。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-17 的核心是沿完整业务流程追踪每一次数据库调用，尤其关注读操作之后的写操作。

## 参考源码

[Less-17/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-17/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-17)

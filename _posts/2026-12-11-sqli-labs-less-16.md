---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-16"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-16"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-16

## 实验模块

模块：SQL注入

场景：双引号括号表单与观察通道

## 漏洞场景

题目名称：Less-16；平台：SQLi-Labs；方向：Web。

Less-16 常被归入盲注学习阶段，但不能简单写成“页面完全没有差别，只能看时间”。上游源码保留了不同的成功与失败图片，因此仍存在结果分支反馈。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | POST 表单字段 uname、passwd |
| 查询上下文 | 双引号字符串，外层各有括号 |
| 页面反馈 | 成功与失败图片不同；结果字段及数据库错误均不直接输出。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址，使用你已有的临时测试账号。示例中 `lab-wrong-password` 要与该账号的密码不同。 两次请求都使用 `POST`，提交表单字段 `uname` 和 `passwd`。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "靶场测试用户名"
$labPass = Read-Host "靶场测试密码"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labPass" "$labBase/Less-16/"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=lab-wrong-password" "$labBase/Less-16/"
```

2. **服务器返回**

与 Less-15 一样，成功和失败使用不同图片，账号字段及数据库异常不直接显示。

3. **修复复核**

以下查询用于已迁移为密码哈希的修复版，把用户名绑定到 `:username`。

```sql
SELECT id, password_hash FROM users WHERE username = :username LIMIT 1;
```

检查账号查询走参数绑定，再用正确和错误的测试密码确认两个响应分支仍可区分。

## 分析与解答

### 1. 这关只能使用时间观察吗？

不能仅凭关卡归类这样判断。源码显示有不同的登录结果页面，当前环境的实际反馈应单独确认。

### 2. 与 Less-12 有什么区别？

输入结构相近，但本关不直接输出用户名密码或数据库错误，观察到的信息更少。

## 漏洞原理与修复思路

使用参数化账号查询和密码哈希验证，保留必要的业务反馈，但不向客户端泄露内部异常和敏感数据。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-16 要学会按证据选择观察维度。标题描述不能覆盖源码中实际存在的页面差别。

## 参考源码

[Less-16/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-16/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-16)
